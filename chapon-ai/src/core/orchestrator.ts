import { randomUUID } from "node:crypto";
import { AGENTS } from "./agents";
import { canPerform, canWriteKnowledge, FOUNDER_ONLY_STATUSES, requiresApproval, visibleKnowledgeFor, APPROVAL_REASONS } from "./governance";
import { DEAD_END_STATUSES, dependenciesMet, dependencyDeadEnd, isTerminal, validatePlanGraph } from "./graph";
import type {
  Approval,
  ExecutionLogEntry,
  KnowledgeDomain,
  KnowledgeItem,
  KnowledgeStatus,
  Mission,
  Notification,
  Priority,
  Sensitivity,
  Task,
} from "./types";
import { LlmError, type LlmProvider } from "@/llm/provider";
import type { Plan } from "@/llm/schemas";
import type { Store } from "@/store/store";

export interface OrchestratorLimits {
  /** Tasks the CEO may plan per mission (the automatic Challenger review is extra). */
  maxTasksPerMission: number;
  /** Attempts per task before it is marked failed. */
  maxAttempts: number;
  /** Task executions per `runMission` call; keeps serverless calls short and costs bounded. */
  maxStepsPerRun: number;
  maxInstructionLength: number;
}

export const DEFAULT_LIMITS: OrchestratorLimits = {
  maxTasksPerMission: 8,
  maxAttempts: 3,
  maxStepsPerRun: 4,
  maxInstructionLength: 8000,
};

export class OrchestratorError extends Error {
  constructor(
    message: string,
    readonly code: "not_found" | "conflict" | "invalid",
  ) {
    super(message);
    this.name = "OrchestratorError";
  }
}

export interface OrchestratorDeps {
  store: Store;
  llm: LlmProvider;
  now?: () => Date;
  newId?: () => string;
  limits?: Partial<OrchestratorLimits>;
}

const PRIORITY_RANK: Record<Priority, number> = { critical: 0, high: 1, normal: 2, low: 3 };

/**
 * The central orchestrator. Every founder instruction becomes a mission:
 *
 *   instruction → CEO plan (one model call) → task DAG → bounded execution
 *   → approvals for gated releases → Challenger review → CEO report.
 *
 * Agents never create tasks for each other: only the CEO plans, once, at the
 * start of a mission. Execution is a single pass over a validated acyclic
 * graph, so agent-to-agent loops cannot occur.
 */
export class Orchestrator {
  private readonly store: Store;
  private readonly llm: LlmProvider;
  private readonly now: () => Date;
  private readonly newId: () => string;
  readonly limits: OrchestratorLimits;

  constructor(deps: OrchestratorDeps) {
    this.store = deps.store;
    this.llm = deps.llm;
    this.now = deps.now ?? (() => new Date());
    this.newId = deps.newId ?? (() => randomUUID());
    this.limits = { ...DEFAULT_LIMITS, ...deps.limits };
  }

  get providerId(): string {
    return this.llm.id;
  }

  // ---------------------------------------------------------------- missions

  async submitInstruction(instruction: string, actor: string): Promise<Mission> {
    const text = instruction.trim();
    if (!text) throw new OrchestratorError("The instruction is empty.", "invalid");
    if (text.length > this.limits.maxInstructionLength) {
      throw new OrchestratorError(`The instruction exceeds ${this.limits.maxInstructionLength} characters.`, "invalid");
    }

    const at = this.iso();
    const mission: Mission = {
      id: this.newId(),
      instruction: text,
      objective: text,
      status: "planning",
      priority: "normal",
      createdAt: at,
      updatedAt: at,
      createdBy: actor,
      planSummary: null,
      report: null,
      taskIds: [],
      provider: this.llm.id,
    };
    await this.store.insertMission(mission);
    await this.audit(actor, "mission.created", mission.id, text.slice(0, 280));

    const knowledge = visibleKnowledgeFor("ceo", await this.store.listKnowledge());
    let plan: Plan;
    try {
      const result = await this.llm.plan({ instruction: text, maxTasks: this.limits.maxTasksPerMission, knowledge });
      plan = result.output;
    } catch (error) {
      return this.failMission(mission, `Planning failed: ${errorMessage(error)}`);
    }

    const problems = this.checkPlan(plan);
    if (problems.length) return this.failMission(mission, `The plan was rejected: ${problems.join(" ")}`);

    const tasks = this.buildTasks(mission, plan);
    for (const task of tasks) await this.store.insertTask(task);

    mission.objective = plan.objective || text;
    mission.priority = plan.priority;
    mission.planSummary = plan.summary;
    mission.taskIds = tasks.map((t) => t.id);
    mission.status = "in_progress";
    await this.propagateBlocking(mission.id);
    await this.refreshMissionStatus(mission);
    await this.audit("agent:ceo", "mission.planned", mission.id, `${tasks.length} tasks. ${plan.summary}`);
    await this.notify("#executive-briefing", `New mission planned (${tasks.length} tasks): ${mission.objective}`);
    return (await this.store.getMission(mission.id)) as Mission;
  }

  /**
   * Executes up to `maxSteps` ready tasks, then closes the mission with a CEO
   * report once every task is terminal. Safe to call repeatedly.
   */
  async runMission(missionId: string, actor: string, maxSteps = this.limits.maxStepsPerRun): Promise<Mission> {
    const mission = await this.requireMission(missionId);
    if (mission.status === "completed" || mission.status === "failed" || mission.status === "cancelled") return mission;

    const steps = Math.max(0, Math.min(maxSteps, this.limits.maxStepsPerRun));
    for (let step = 0; step < steps; step++) {
      await this.promoteReadyTasks(missionId);
      const next = await this.nextReadyTask(missionId);
      if (!next) break;
      await this.executeTask(mission, next, actor);
    }
    await this.promoteReadyTasks(missionId);
    return this.refreshMissionStatus(await this.requireMission(missionId));
  }

  async cancelMission(missionId: string, actor: string): Promise<Mission> {
    const mission = await this.requireMission(missionId);
    if (mission.status === "completed" || mission.status === "cancelled") {
      throw new OrchestratorError(`Mission is already ${mission.status}.`, "conflict");
    }
    for (const task of await this.store.listTasks({ missionId })) {
      if (isTerminal(task.status)) continue;
      if (task.approvalId) {
        const approval = await this.store.getApproval(task.approvalId);
        if (approval?.status === "pending") {
          await this.store.updateApproval({
            ...approval,
            status: "rejected",
            decidedAt: this.iso(),
            decidedBy: actor,
            decisionNote: "Mission cancelled.",
          });
        }
      }
      this.transition(task, "cancelled", "cancelled", "Mission cancelled by the founder.");
      await this.store.updateTask(task);
    }
    mission.status = "cancelled";
    mission.updatedAt = this.iso();
    await this.store.updateMission(mission);
    await this.audit(actor, "mission.cancelled", missionId, mission.objective);
    return mission;
  }

  // --------------------------------------------------------------- approvals

  async decideApproval(
    approvalId: string,
    decision: "approved" | "rejected",
    actor: string,
    note?: string,
  ): Promise<Approval> {
    const approval = await this.store.getApproval(approvalId);
    if (!approval) throw new OrchestratorError("Approval not found.", "not_found");
    if (approval.status !== "pending") throw new OrchestratorError(`Approval is already ${approval.status}.`, "conflict");
    const task = await this.store.getTask(approval.taskId);
    if (!task) throw new OrchestratorError("The task linked to this approval no longer exists.", "not_found");
    if (task.status !== "awaiting_approval") {
      throw new OrchestratorError(`The task is ${task.status}, not awaiting approval.`, "conflict");
    }

    const decided: Approval = {
      ...approval,
      status: decision,
      decidedAt: this.iso(),
      decidedBy: actor,
      decisionNote: note?.trim() || null,
    };
    await this.store.updateApproval(decided);

    if (decision === "approved") {
      this.log(task, "approved", `Released by ${actor}.${note ? ` Note: ${note}` : ""}`);
      await this.release(task);
      await this.notify(AGENTS[task.owner].slackChannel, `Approved and released — ${task.title}`);
    } else {
      task.blockedReason = note?.trim() ? `Rejected by the founder: ${note.trim()}` : "Rejected by the founder.";
      this.transition(task, "rejected", "rejected", task.blockedReason);
      await this.store.updateTask(task);
      await this.propagateBlocking(task.missionId);
    }
    await this.audit(actor, `approval.${decision}`, approval.id, `${task.title}${note ? ` — ${note}` : ""}`);
    await this.refreshMissionStatus(await this.requireMission(task.missionId));
    return decided;
  }

  // --------------------------------------------------------------- knowledge

  /** Founder-authored knowledge. The founder may record any status except "completed_action". */
  async addFounderKnowledge(
    input: { domain: KnowledgeDomain; statement: string; status: KnowledgeStatus; sensitivity?: Sensitivity },
    actor: string,
  ): Promise<KnowledgeItem> {
    const statement = input.statement.trim();
    if (!statement) throw new OrchestratorError("The statement is empty.", "invalid");
    if (input.status === "completed_action") {
      throw new OrchestratorError("Completed actions are recorded by the system.", "invalid");
    }
    const item = this.knowledgeItem(input.domain, input.status, statement, { kind: "founder" }, input.sensitivity);
    await this.store.insertKnowledge(item);
    await this.audit(actor, "knowledge.created", item.id, `[${item.status}] ${statement.slice(0, 200)}`);
    return item;
  }

  /**
   * Founder review of knowledge: promote an agent hypothesis/recommendation
   * to a verified fact or validated decision, or mark anything obsolete.
   */
  async setKnowledgeStatus(id: string, status: KnowledgeStatus, actor: string): Promise<KnowledgeItem> {
    const item = await this.store.getKnowledge(id);
    if (!item) throw new OrchestratorError("Knowledge item not found.", "not_found");
    const allowed =
      status === "obsolete" ||
      (FOUNDER_ONLY_STATUSES.has(status) && (item.status === "hypothesis" || item.status === "recommendation"));
    if (!allowed) throw new OrchestratorError(`Cannot change "${item.status}" to "${status}".`, "invalid");
    const updated = { ...item, status, updatedAt: this.iso() };
    await this.store.updateKnowledge(updated);
    await this.audit(actor, "knowledge.status_changed", id, `${item.status} → ${status}`);
    return updated;
  }

  // ----------------------------------------------------------------- internal

  private checkPlan(plan: Plan): string[] {
    const problems: string[] = [];
    if (!plan.tasks.length) problems.push("It contains no task.");
    if (plan.tasks.length > this.limits.maxTasksPerMission) {
      problems.push(`It has ${plan.tasks.length} tasks; the limit is ${this.limits.maxTasksPerMission}.`);
    }
    const graph = validatePlanGraph(plan.tasks.map((t) => ({ ref: t.ref, dependsOn: t.dependsOn })));
    if (!graph.ok) problems.push(...graph.errors);
    return problems;
  }

  private buildTasks(mission: Mission, plan: Plan): Task[] {
    const at = this.iso();
    const idByRef = new Map(plan.tasks.map((t) => [t.ref, this.newId()]));
    const tasks: Task[] = plan.tasks.map((p, position) => {
      const task = this.blankTask(mission.id, at, {
        id: idByRef.get(p.ref) as string,
        ref: p.ref,
        position,
        title: p.title,
        owner: p.owner,
        objective: p.objective,
        priority: p.priority,
        actionType: p.actionType,
        deadline: p.deadline,
        dependencies: [...new Set(p.dependsOn)].map((ref) => idByRef.get(ref) as string),
        expectedDeliverable: p.expectedDeliverable,
      });
      const permission = canPerform(p.owner, p.actionType);
      if (!permission.allowed) {
        task.status = "blocked";
        task.blockedReason = permission.reason;
        this.log(task, "blocked", permission.reason);
      } else if (!task.dependencies.length) {
        task.status = "ready";
        this.log(task, "ready", "No dependencies.");
      }
      return task;
    });

    const needsChallenge =
      !tasks.some((t) => t.owner === "challenger") &&
      (tasks.length >= 2 || tasks.some((t) => requiresApproval(t.actionType)));
    if (needsChallenge) {
      tasks.push(
        this.blankTask(mission.id, at, {
          id: this.newId(),
          ref: "CHL",
          position: tasks.length,
          title: "Challenger review",
          owner: "challenger",
          objective:
            "Challenge the mission's deliverables: unsupported claims, risks, weak assumptions, alternatives. Give a verdict.",
          priority: plan.priority,
          actionType: "analysis",
          deadline: null,
          dependencies: tasks.map((t) => t.id),
          expectedDeliverable: "Challenge review with a GO / GO WITH CHANGES / REVISE verdict",
        }),
      );
    }
    return tasks;
  }

  private blankTask(
    missionId: string,
    at: string,
    fields: Pick<
      Task,
      "id" | "ref" | "position" | "title" | "owner" | "objective" | "priority" | "actionType" | "deadline" | "dependencies" | "expectedDeliverable"
    >,
  ): Task {
    return {
      ...fields,
      missionId,
      status: "pending",
      createdAt: at,
      updatedAt: at,
      deliverable: null,
      summary: null,
      attempts: 0,
      approvalId: null,
      proposedKnowledge: [],
      followUps: [],
      confidence: null,
      blockedReason: null,
      log: [{ at, event: "created", message: `Assigned to ${AGENTS[fields.owner].code}.` }],
    };
  }

  private async executeTask(mission: Mission, task: Task, actor: string): Promise<void> {
    const agent = AGENTS[task.owner];
    task.attempts += 1;
    this.transition(task, "running", "started", `Attempt ${task.attempts} of ${this.limits.maxAttempts}.`);
    await this.store.updateTask(task);
    await this.audit(actor, "task.started", task.id, `${agent.code}: ${task.title}`);

    const all = await this.store.listTasks({ missionId: task.missionId });
    const dependencies = all.filter((t) => task.dependencies.includes(t.id));
    const knowledge = visibleKnowledgeFor(task.owner, await this.store.listKnowledge());

    try {
      const { output, usage, servedBy } = await this.llm.execute({ agent, mission, task, dependencies, knowledge });
      task.deliverable = output.deliverable;
      task.summary = output.summary;
      task.followUps = output.followUps;
      task.confidence = output.confidence;
      task.proposedKnowledge = output.knowledge
        .filter((k) => canWriteKnowledge(task.owner, k.domain) && k.statement.trim())
        .map((k) => ({ domain: k.domain, status: k.status, statement: k.statement.trim() }));
      this.log(task, "succeeded", `Deliverable produced${servedBy ? ` by ${servedBy}` : ""}.`, usage);

      if (requiresApproval(task.actionType)) {
        await this.requestApproval(task);
      } else {
        await this.release(task);
        await this.notify(agent.slackChannel, `${agent.code} completed — ${task.title}: ${output.summary}`);
      }
    } catch (error) {
      const retryable = error instanceof LlmError ? error.retryable : false;
      const message = errorMessage(error);
      if (retryable && task.attempts < this.limits.maxAttempts) {
        this.transition(task, "ready", "attempt_failed", `${message} Will retry.`);
        await this.store.updateTask(task);
      } else {
        task.blockedReason = message;
        this.transition(task, "failed", "failed", message);
        await this.store.updateTask(task);
        await this.audit("system", "task.failed", task.id, message);
        await this.notify("#critical-alerts", `Task failed — ${agent.code}: ${task.title}. ${message}`);
        await this.propagateBlocking(task.missionId);
      }
    }
  }

  private async requestApproval(task: Task): Promise<void> {
    const approval: Approval = {
      id: this.newId(),
      kind: "task_release",
      missionId: task.missionId,
      taskId: task.id,
      requestedBy: task.owner,
      actionType: task.actionType,
      title: task.title,
      reason: APPROVAL_REASONS[task.actionType] ?? "Founder approval required.",
      payload: task.deliverable ?? "",
      status: "pending",
      createdAt: this.iso(),
      decidedAt: null,
      decidedBy: null,
      decisionNote: null,
    };
    await this.store.insertApproval(approval);
    task.approvalId = approval.id;
    this.transition(task, "awaiting_approval", "approval_requested", approval.reason);
    await this.store.updateTask(task);
    await this.audit(`agent:${task.owner}`, "approval.requested", approval.id, `${task.actionType}: ${task.title}`);
    await this.notify("#approvals", `Approval needed (${task.actionType}) — ${AGENTS[task.owner].code}: ${task.title}`);
  }

  /** Marks a task completed and records its knowledge and the completed action. */
  private async release(task: Task): Promise<void> {
    this.transition(task, "completed", "succeeded", "Released.");
    await this.store.updateTask(task);
    for (const k of task.proposedKnowledge) {
      await this.store.insertKnowledge(
        this.knowledgeItem(k.domain, k.status, k.statement, { kind: "agent", agentId: task.owner, taskId: task.id }),
      );
    }
    await this.store.insertKnowledge(
      this.knowledgeItem(
        "operations",
        "completed_action",
        `${AGENTS[task.owner].code} completed "${task.title}"${task.summary ? `: ${task.summary}` : "."}`,
        { kind: "system" },
      ),
    );
    await this.audit(`agent:${task.owner}`, "task.completed", task.id, task.title);
  }

  private async promoteReadyTasks(missionId: string): Promise<void> {
    await this.propagateBlocking(missionId);
    const tasks = await this.store.listTasks({ missionId });
    const byId = new Map(tasks.map((t) => [t.id, t]));
    for (const task of tasks) {
      if (task.status === "pending" && dependenciesMet(task, byId)) {
        this.transition(task, "ready", "ready", "All dependencies completed.");
        await this.store.updateTask(task);
      }
    }
  }

  /** Blocks every task downstream of a failed, rejected, blocked or cancelled task. */
  private async propagateBlocking(missionId: string): Promise<void> {
    const tasks = await this.store.listTasks({ missionId });
    const byId = new Map(tasks.map((t) => [t.id, t]));
    let changed = true;
    while (changed) {
      changed = false;
      for (const task of tasks) {
        if (task.status !== "pending" && task.status !== "ready") continue;
        const dead = dependencyDeadEnd(task, byId);
        if (!dead) continue;
        task.blockedReason = `Dependency ${dead.ref} ended as ${dead.status}.`;
        this.transition(task, "blocked", "blocked", task.blockedReason);
        await this.store.updateTask(task);
        changed = true;
      }
    }
  }

  private async nextReadyTask(missionId: string): Promise<Task | undefined> {
    const ready = (await this.store.listTasks({ missionId })).filter((t) => t.status === "ready");
    ready.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.createdAt.localeCompare(b.createdAt));
    // The Challenger always goes last among equally ready tasks.
    ready.sort((a, b) => Number(a.owner === "challenger") - Number(b.owner === "challenger"));
    return ready[0];
  }

  private async refreshMissionStatus(mission: Mission): Promise<Mission> {
    if (mission.status === "cancelled" || mission.status === "failed" || mission.status === "completed") return mission;
    const tasks = await this.store.listTasks({ missionId: mission.id });
    const has = (...statuses: Task["status"][]) => tasks.some((t) => statuses.includes(t.status));

    if (has("ready", "running")) mission.status = "in_progress";
    else if (has("awaiting_approval", "pending")) mission.status = "awaiting_approval";
    else {
      mission.report = await this.buildReport(mission, tasks);
      mission.status = tasks.some((t) => t.status === "completed") ? "completed" : "failed";
      await this.audit("agent:ceo", `mission.${mission.status}`, mission.id, mission.objective);
      await this.notify(
        mission.status === "completed" ? "#executive-briefing" : "#critical-alerts",
        `Mission ${mission.status}: ${mission.objective}`,
      );
    }
    mission.updatedAt = this.iso();
    await this.store.updateMission(mission);
    return mission;
  }

  private async buildReport(mission: Mission, tasks: Task[]): Promise<string> {
    try {
      const { output } = await this.llm.report({ mission, tasks });
      return `## ${output.headline}\n\n${output.report}`;
    } catch (error) {
      const lines = tasks.map((t) => `- ${t.ref} [${t.status}] ${t.title}${t.summary ? ` — ${t.summary}` : ""}`);
      return `## Mission records\n\nThe CEO report could not be generated (${errorMessage(error)}). Task records:\n\n${lines.join("\n")}`;
    }
  }

  private async failMission(mission: Mission, reason: string): Promise<Mission> {
    mission.status = "failed";
    mission.report = reason;
    mission.updatedAt = this.iso();
    await this.store.updateMission(mission);
    await this.audit("agent:ceo", "mission.failed", mission.id, reason);
    await this.notify("#critical-alerts", `Mission failed at planning: ${reason}`);
    return mission;
  }

  private async requireMission(id: string): Promise<Mission> {
    const mission = await this.store.getMission(id);
    if (!mission) throw new OrchestratorError("Mission not found.", "not_found");
    return mission;
  }

  private knowledgeItem(
    domain: KnowledgeDomain,
    status: KnowledgeStatus,
    statement: string,
    source: KnowledgeItem["source"],
    sensitivity: Sensitivity = "internal",
  ): KnowledgeItem {
    const at = this.iso();
    return { id: this.newId(), domain, status, sensitivity, statement, source, createdAt: at, updatedAt: at, supersededBy: null };
  }

  private transition(task: Task, status: Task["status"], event: ExecutionLogEntry["event"], message: string): void {
    if (DEAD_END_STATUSES.has(task.status) && status !== task.status) {
      throw new OrchestratorError(`Task ${task.ref} is ${task.status} and cannot become ${status}.`, "conflict");
    }
    task.status = status;
    this.log(task, event, message);
  }

  private log(task: Task, event: ExecutionLogEntry["event"], message: string, usage?: ExecutionLogEntry["usage"]): void {
    const at = this.iso();
    task.updatedAt = at;
    task.log.push(usage ? { at, event, message, usage } : { at, event, message });
  }

  private async audit(actor: string, action: string, target: string, detail: string): Promise<void> {
    await this.store.appendAudit({ id: this.newId(), at: this.iso(), actor, action, target, detail });
  }

  private async notify(channel: Notification["channel"], text: string): Promise<void> {
    await this.store.appendNotification({ id: this.newId(), at: this.iso(), channel, text, delivery: "outbox" });
  }

  private iso(): string {
    return this.now().toISOString();
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
