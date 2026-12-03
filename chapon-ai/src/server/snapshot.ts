import { listAgents } from "@/core/agents";
import { APPROVAL_REQUIRED } from "@/core/governance";
import type { AgentId, Approval, AuditEvent, KnowledgeItem, Mission, Notification, Task } from "@/core/types";
import type { Runtime } from "./runtime";

export interface AgentView {
  id: AgentId;
  code: string;
  name: string;
  mission: string;
  responsibilities: string[];
  deliverables: string[];
  allowedActions: { action: string; gated: boolean }[];
  knowledgeRead: string[];
  knowledgeWrite: string[];
  slackChannel: string;
}

export interface SystemStatus {
  provider: string;
  providerLive: boolean;
  storage: string;
  storageDurable: boolean;
  authMode: string;
  limits: { maxTasksPerMission: number; maxAttempts: number; maxStepsPerRun: number };
  gatedActions: string[];
  /** Totals from task execution logs. */
  usage: { inputTokens: number; outputTokens: number };
}

export interface Snapshot {
  generatedAt: string;
  system: SystemStatus;
  agents: AgentView[];
  missions: Mission[];
  tasks: Task[];
  approvals: Approval[];
  knowledge: KnowledgeItem[];
  audit: AuditEvent[];
  notifications: Notification[];
}

/** Everything the Command Center renders, in one read. */
export async function buildSnapshot(runtime: Runtime): Promise<Snapshot> {
  const { store, llm, orchestrator, auth } = runtime;
  const [missions, tasks, approvals, knowledge, audit, notifications] = await Promise.all([
    store.listMissions(),
    store.listTasks(),
    store.listApprovals(),
    store.listKnowledge(),
    store.listAudit(150),
    store.listNotifications(80),
  ]);
  const usage = tasks
    .flatMap((t) => t.log)
    .reduce(
      (sum, entry) => ({
        inputTokens: sum.inputTokens + (entry.usage?.inputTokens ?? 0),
        outputTokens: sum.outputTokens + (entry.usage?.outputTokens ?? 0),
      }),
      { inputTokens: 0, outputTokens: 0 },
    );
  return {
    generatedAt: new Date().toISOString(),
    system: {
      provider: llm.id,
      providerLive: llm.live,
      storage: store.kind,
      storageDurable: store.durable,
      authMode: auth.mode,
      limits: {
        maxTasksPerMission: orchestrator.limits.maxTasksPerMission,
        maxAttempts: orchestrator.limits.maxAttempts,
        maxStepsPerRun: orchestrator.limits.maxStepsPerRun,
      },
      gatedActions: [...APPROVAL_REQUIRED],
      usage,
    },
    agents: listAgents().map((a) => ({
      id: a.id,
      code: a.code,
      name: a.name,
      mission: a.mission,
      responsibilities: a.responsibilities,
      deliverables: a.deliverables,
      allowedActions: a.allowedActions.map((action) => ({ action, gated: APPROVAL_REQUIRED.has(action) })),
      knowledgeRead: a.knowledgeRead,
      knowledgeWrite: a.knowledgeWrite,
      slackChannel: a.slackChannel,
    })),
    missions,
    tasks,
    approvals,
    knowledge,
    audit,
    notifications,
  };
}
