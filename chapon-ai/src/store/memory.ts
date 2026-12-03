import type {
  Approval,
  ApprovalStatus,
  AuditEvent,
  KnowledgeItem,
  Mission,
  Notification,
  Task,
} from "@/core/types";
import type { Store } from "./store";

const clone = <T>(value: T): T => structuredClone(value);

function newestFirst<T extends { createdAt: string }>(items: T[]): T[] {
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * In-memory store. Not durable: on serverless hosting each instance has its
 * own copy and data disappears on restart. Used for local development, tests
 * and preview demos until the dedicated Supabase project exists.
 */
export class MemoryStore implements Store {
  readonly kind = "memory" as const;
  readonly durable = false;

  private missions = new Map<string, Mission>();
  private tasks = new Map<string, Task>();
  private approvals = new Map<string, Approval>();
  private knowledge = new Map<string, KnowledgeItem>();
  private audit: AuditEvent[] = [];
  private notifications: Notification[] = [];

  private static insert<T extends { id: string }>(map: Map<string, T>, item: T, label: string) {
    if (map.has(item.id)) throw new Error(`${label} ${item.id} already exists`);
    map.set(item.id, clone(item));
  }

  private static update<T extends { id: string }>(map: Map<string, T>, item: T, label: string) {
    if (!map.has(item.id)) throw new Error(`${label} ${item.id} not found`);
    map.set(item.id, clone(item));
  }

  async insertMission(m: Mission) {
    MemoryStore.insert(this.missions, m, "Mission");
  }
  async updateMission(m: Mission) {
    MemoryStore.update(this.missions, m, "Mission");
  }
  async getMission(id: string) {
    const m = this.missions.get(id);
    return m ? clone(m) : null;
  }
  async listMissions() {
    return newestFirst([...this.missions.values()].map(clone));
  }

  async insertTask(t: Task) {
    MemoryStore.insert(this.tasks, t, "Task");
  }
  async updateTask(t: Task) {
    MemoryStore.update(this.tasks, t, "Task");
  }
  async getTask(id: string) {
    const t = this.tasks.get(id);
    return t ? clone(t) : null;
  }
  async listTasks(filter?: { missionId?: string }) {
    const all = [...this.tasks.values()].filter((t) => !filter?.missionId || t.missionId === filter.missionId);
    return all.map(clone).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.position - b.position);
  }

  async insertApproval(a: Approval) {
    MemoryStore.insert(this.approvals, a, "Approval");
  }
  async updateApproval(a: Approval) {
    MemoryStore.update(this.approvals, a, "Approval");
  }
  async getApproval(id: string) {
    const a = this.approvals.get(id);
    return a ? clone(a) : null;
  }
  async listApprovals(filter?: { status?: ApprovalStatus }) {
    const all = [...this.approvals.values()].filter((a) => !filter?.status || a.status === filter.status);
    return newestFirst(all.map(clone));
  }

  async insertKnowledge(k: KnowledgeItem) {
    MemoryStore.insert(this.knowledge, k, "Knowledge item");
  }
  async updateKnowledge(k: KnowledgeItem) {
    MemoryStore.update(this.knowledge, k, "Knowledge item");
  }
  async getKnowledge(id: string) {
    const k = this.knowledge.get(id);
    return k ? clone(k) : null;
  }
  async listKnowledge() {
    return newestFirst([...this.knowledge.values()].map(clone));
  }

  async appendAudit(e: AuditEvent) {
    this.audit.push(Object.freeze(clone(e)));
  }
  async listAudit(limit = 200) {
    return this.audit.slice(-limit).reverse().map(clone);
  }

  async appendNotification(n: Notification) {
    this.notifications.push(clone(n));
  }
  async listNotifications(limit = 100) {
    return this.notifications.slice(-limit).reverse().map(clone);
  }
}
