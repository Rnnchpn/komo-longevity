/**
 * CHAPON AI — core domain types.
 *
 * These types are framework-agnostic: they are shared by the orchestrator,
 * the storage adapters, the API routes and the Command Center UI.
 */

export const AGENT_IDS = ["ceo", "cmo", "cso", "cro", "cpo", "coo", "challenger"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

export const KNOWLEDGE_DOMAINS = [
  "institution",
  "komo",
  "science",
  "commercial",
  "marketing",
  "technology",
  "operations",
] as const;
export type KnowledgeDomain = (typeof KNOWLEDGE_DOMAINS)[number];

/**
 * Every unit of work declares what kind of action it is. Governance decides,
 * from this value alone, whether the result can be released autonomously or
 * must wait for the founder.
 */
export const ACTION_TYPES = [
  // Autonomous (master prompt §12, "Agents may autonomously")
  "research",
  "analysis",
  "document",
  "internal_task",
  "proposal",
  "draft_communication",
  "update_internal_record",
  "run_workflow",
  "monitor",
  "report",
  "delegate",
  // Founder approval mandatory (master prompt §12)
  "payment",
  "financial_commitment",
  "contract",
  "pricing_change",
  "legal_commitment",
  "external_communication",
  "scientific_claim",
  "health_data_operation",
  "production_change",
  "irreversible_action",
] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const PRIORITIES = ["low", "normal", "high", "critical"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const TASK_STATUSES = [
  "pending", // waiting for dependencies
  "ready", // dependencies met, can run
  "running",
  "awaiting_approval", // deliverable produced, release needs the founder
  "completed",
  "rejected", // founder refused the release
  "failed", // retries exhausted
  "blocked", // a dependency failed / was rejected, or the owner lacks permission
  "cancelled",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const MISSION_STATUSES = [
  "planning",
  "in_progress",
  "awaiting_approval",
  "completed",
  "failed",
  "cancelled",
] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

export interface ExecutionLogEntry {
  at: string;
  event:
    | "created"
    | "ready"
    | "started"
    | "succeeded"
    | "attempt_failed"
    | "failed"
    | "approval_requested"
    | "approved"
    | "rejected"
    | "blocked"
    | "cancelled";
  message: string;
  /** Token usage reported by the model provider for this step, if any. */
  usage?: TokenUsage;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface Task {
  id: string;
  missionId: string;
  /** Short reference used inside a plan for dependencies (e.g. "T1"). */
  ref: string;
  /** Order of the task inside its mission's plan. */
  position: number;
  title: string;
  owner: AgentId;
  objective: string;
  priority: Priority;
  actionType: ActionType;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  deadline: string | null;
  /** Task ids (not refs) this task depends on. */
  dependencies: string[];
  /** What the task must produce, as stated by the plan. */
  expectedDeliverable: string;
  /** What the task actually produced (markdown), once executed. */
  deliverable: string | null;
  summary: string | null;
  attempts: number;
  approvalId: string | null;
  /** Knowledge proposed by the agent; stored only when the task is released. */
  proposedKnowledge: ProposedKnowledge[];
  /** Follow-up ideas. Recorded for the founder; never auto-created as tasks. */
  followUps: string[];
  confidence: "low" | "medium" | "high" | null;
  /** Why the task is blocked/failed, when it is. */
  blockedReason: string | null;
  log: ExecutionLogEntry[];
}

export interface ProposedKnowledge {
  domain: KnowledgeDomain;
  status: "hypothesis" | "recommendation";
  statement: string;
}

export interface Mission {
  id: string;
  instruction: string;
  objective: string;
  status: MissionStatus;
  priority: Priority;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  planSummary: string | null;
  report: string | null;
  taskIds: string[];
  /** Which model provider produced the plan ("claude:<model>" or "offline"). */
  provider: string;
}

export const APPROVAL_STATUSES = ["pending", "approved", "rejected"] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export interface Approval {
  id: string;
  kind: "task_release";
  missionId: string;
  taskId: string;
  requestedBy: AgentId;
  actionType: ActionType;
  title: string;
  reason: string;
  /** What the founder is approving: the deliverable to be released. */
  payload: string;
  status: ApprovalStatus;
  createdAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  decisionNote: string | null;
}

/**
 * Epistemic status of a knowledge item (master prompt §9). Agents can only
 * create `hypothesis` and `recommendation`; the system records
 * `completed_action`; only the founder can create or promote to
 * `verified_fact` and `validated_decision`.
 */
export const KNOWLEDGE_STATUSES = [
  "hypothesis",
  "recommendation",
  "verified_fact",
  "validated_decision",
  "completed_action",
  "obsolete",
] as const;
export type KnowledgeStatus = (typeof KNOWLEDGE_STATUSES)[number];

export const SENSITIVITIES = ["internal", "confidential", "health_restricted"] as const;
export type Sensitivity = (typeof SENSITIVITIES)[number];

export interface KnowledgeItem {
  id: string;
  domain: KnowledgeDomain;
  status: KnowledgeStatus;
  sensitivity: Sensitivity;
  statement: string;
  source: { kind: "agent"; agentId: AgentId; taskId: string | null } | { kind: "founder" } | { kind: "system" };
  createdAt: string;
  updatedAt: string;
  supersededBy: string | null;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface Notification {
  id: string;
  at: string;
  channel:
    | "#executive-briefing"
    | "#agent-activity"
    | "#approvals"
    | "#commercial"
    | "#marketing"
    | "#science"
    | "#product-tech"
    | "#critical-alerts";
  text: string;
  /** "outbox" until a Slack transport is connected (Phase 5). */
  delivery: "outbox" | "delivered" | "failed";
}
