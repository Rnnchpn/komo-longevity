import type {
  Approval,
  ApprovalStatus,
  AuditEvent,
  KnowledgeItem,
  Mission,
  Notification,
  Task,
} from "@/core/types";

/**
 * Persistence boundary. The orchestrator only talks to this interface, so the
 * in-memory adapter (dev, tests, previews) and the Supabase adapter
 * (production, next milestone) are interchangeable.
 */
export interface Store {
  readonly kind: "memory" | "supabase";
  /** True when data survives a restart / another serverless instance. */
  readonly durable: boolean;

  insertMission(mission: Mission): Promise<void>;
  updateMission(mission: Mission): Promise<void>;
  getMission(id: string): Promise<Mission | null>;
  listMissions(): Promise<Mission[]>;

  insertTask(task: Task): Promise<void>;
  updateTask(task: Task): Promise<void>;
  getTask(id: string): Promise<Task | null>;
  listTasks(filter?: { missionId?: string }): Promise<Task[]>;

  insertApproval(approval: Approval): Promise<void>;
  updateApproval(approval: Approval): Promise<void>;
  getApproval(id: string): Promise<Approval | null>;
  listApprovals(filter?: { status?: ApprovalStatus }): Promise<Approval[]>;

  insertKnowledge(item: KnowledgeItem): Promise<void>;
  updateKnowledge(item: KnowledgeItem): Promise<void>;
  getKnowledge(id: string): Promise<KnowledgeItem | null>;
  listKnowledge(): Promise<KnowledgeItem[]>;

  /** Append-only. */
  appendAudit(event: AuditEvent): Promise<void>;
  listAudit(limit?: number): Promise<AuditEvent[]>;

  appendNotification(notification: Notification): Promise<void>;
  listNotifications(limit?: number): Promise<Notification[]>;
}
