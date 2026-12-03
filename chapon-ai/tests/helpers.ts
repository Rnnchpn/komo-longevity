import { Orchestrator, type OrchestratorLimits } from "@/core/orchestrator";
import { LlmError, type ExecuteInput, type LlmProvider, type ReportInput } from "@/llm/provider";
import { OfflineProvider } from "@/llm/offline";
import type { Plan, PlannedTask, TaskResult } from "@/llm/schemas";
import { MemoryStore } from "@/store/memory";

/** Deterministic clock: each call advances one second. */
export function fakeClock(start = "2026-12-03T09:00:00.000Z") {
  let t = Date.parse(start);
  return () => new Date((t += 1000));
}

export function sequentialIds() {
  let n = 0;
  return () => `id-${String(++n).padStart(4, "0")}`;
}

export function task(partial: Partial<PlannedTask> & Pick<PlannedTask, "ref" | "owner">): PlannedTask {
  return {
    title: `Task ${partial.ref}`,
    objective: `Objective ${partial.ref}`,
    priority: "normal",
    actionType: "analysis",
    expectedDeliverable: `Deliverable ${partial.ref}`,
    dependsOn: [],
    deadline: null,
    ...partial,
  };
}

export function plan(tasks: PlannedTask[], extra: Partial<Plan> = {}): Plan {
  return { objective: "Test objective", summary: "Test plan", priority: "normal", tasks, ...extra };
}

type ExecuteBehaviour = (input: ExecuteInput, call: number) => TaskResult | Error;

/** Provider whose plan and per-task behaviour are scripted by the test. */
export class ScriptedProvider implements LlmProvider {
  readonly id = "scripted";
  readonly live = false;
  readonly executeCalls: ExecuteInput[] = [];
  private calls = new Map<string, number>();

  constructor(
    private readonly planOutput: Plan | Error,
    private readonly behaviour: ExecuteBehaviour = (input) => result(`Done: ${input.task.title}`),
  ) {}

  async plan() {
    if (this.planOutput instanceof Error) throw this.planOutput;
    return { output: this.planOutput };
  }

  async execute(input: ExecuteInput) {
    this.executeCalls.push(input);
    const n = (this.calls.get(input.task.ref) ?? 0) + 1;
    this.calls.set(input.task.ref, n);
    const out = this.behaviour(input, n);
    if (out instanceof Error) throw out;
    return { output: out, usage: { inputTokens: 100, outputTokens: 50 } };
  }

  async report(input: ReportInput) {
    return { output: { headline: "Report", report: `${input.tasks.length} tasks recorded.` } };
  }
}

export function result(summary: string, extra: Partial<TaskResult> = {}): TaskResult {
  return { summary, deliverable: `# ${summary}`, knowledge: [], followUps: [], confidence: "medium", ...extra };
}

export const retryable = (msg = "overloaded") => new LlmError(msg, true, "overloaded");
export const fatal = (msg = "refused") => new LlmError(msg, false, "refusal");

export function setup(llm: LlmProvider = new OfflineProvider(), limits: Partial<OrchestratorLimits> = {}) {
  const store = new MemoryStore();
  const orchestrator = new Orchestrator({ store, llm, now: fakeClock(), newId: sequentialIds(), limits });
  return { store, orchestrator };
}

/** Runs a mission until it stops making progress. */
export async function runToRest(orchestrator: Orchestrator, missionId: string, maxRounds = 20) {
  let mission = await orchestrator.runMission(missionId, "founder");
  for (let i = 0; i < maxRounds && mission.status === "in_progress"; i++) {
    mission = await orchestrator.runMission(missionId, "founder");
  }
  return mission;
}
