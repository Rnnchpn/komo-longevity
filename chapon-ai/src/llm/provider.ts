import type { AgentDefinition } from "@/core/agents";
import type { KnowledgeItem, Mission, Task, TokenUsage } from "@/core/types";
import type { MissionReport, Plan, TaskResult } from "./schemas";

export interface LlmResult<T> {
  output: T;
  usage?: TokenUsage;
  /** Model that actually served the request (may differ after a fallback). */
  servedBy?: string;
}

export interface PlanInput {
  instruction: string;
  maxTasks: number;
  knowledge: KnowledgeItem[];
}

export interface ExecuteInput {
  agent: AgentDefinition;
  mission: Mission;
  task: Task;
  /** Completed dependencies, with their deliverables. */
  dependencies: Task[];
  knowledge: KnowledgeItem[];
}

export interface ReportInput {
  mission: Mission;
  tasks: Task[];
}

/**
 * Model provider used by the orchestrator. Implementations must throw
 * `LlmError` so the orchestrator can decide whether to retry.
 */
export interface LlmProvider {
  /** "claude:<model>" or "offline". */
  readonly id: string;
  /** False for the offline simulator: its output is not real analysis. */
  readonly live: boolean;
  plan(input: PlanInput): Promise<LlmResult<Plan>>;
  execute(input: ExecuteInput): Promise<LlmResult<TaskResult>>;
  report(input: ReportInput): Promise<LlmResult<MissionReport>>;
}

export class LlmError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
    readonly code: "refusal" | "rate_limited" | "overloaded" | "invalid_output" | "auth" | "bad_request" | "network" | "unknown",
  ) {
    super(message);
    this.name = "LlmError";
  }
}
