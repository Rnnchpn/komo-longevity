import type { Task, TaskStatus } from "./types";

export interface PlanNode {
  ref: string;
  dependsOn: string[];
}

export type PlanValidation = { ok: true; order: string[] } | { ok: false; errors: string[] };

/**
 * Validates a plan's dependency graph: unique refs, known dependencies,
 * no self-dependency and no cycle. Returns a topological order on success.
 */
export function validatePlanGraph(nodes: PlanNode[]): PlanValidation {
  const errors: string[] = [];
  const refs = new Set<string>();
  for (const node of nodes) {
    if (!node.ref.trim()) errors.push("A task has an empty ref.");
    if (refs.has(node.ref)) errors.push(`Duplicate task ref "${node.ref}".`);
    refs.add(node.ref);
  }
  for (const node of nodes) {
    for (const dep of node.dependsOn) {
      if (dep === node.ref) errors.push(`Task "${node.ref}" depends on itself.`);
      else if (!refs.has(dep)) errors.push(`Task "${node.ref}" depends on unknown task "${dep}".`);
    }
  }
  if (errors.length) return { ok: false, errors };

  // Kahn's algorithm.
  const indegree = new Map<string, number>(nodes.map((n) => [n.ref, 0]));
  const dependents = new Map<string, string[]>(nodes.map((n) => [n.ref, []]));
  for (const node of nodes) {
    for (const dep of new Set(node.dependsOn)) {
      indegree.set(node.ref, (indegree.get(node.ref) ?? 0) + 1);
      dependents.get(dep)?.push(node.ref);
    }
  }
  const queue = nodes.filter((n) => indegree.get(n.ref) === 0).map((n) => n.ref);
  const order: string[] = [];
  while (queue.length) {
    const ref = queue.shift() as string;
    order.push(ref);
    for (const next of dependents.get(ref) ?? []) {
      const remaining = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, remaining);
      if (remaining === 0) queue.push(next);
    }
  }
  if (order.length !== nodes.length) {
    const cyclic = nodes.filter((n) => !order.includes(n.ref)).map((n) => n.ref);
    return { ok: false, errors: [`Dependency cycle between tasks: ${cyclic.join(", ")}.`] };
  }
  return { ok: true, order };
}

export const TERMINAL_STATUSES: ReadonlySet<TaskStatus> = new Set<TaskStatus>([
  "completed",
  "rejected",
  "failed",
  "blocked",
  "cancelled",
]);

/** Statuses after which dependents can never run. */
export const DEAD_END_STATUSES: ReadonlySet<TaskStatus> = new Set<TaskStatus>([
  "rejected",
  "failed",
  "blocked",
  "cancelled",
]);

export function isTerminal(status: TaskStatus): boolean {
  return TERMINAL_STATUSES.has(status);
}

/** True when every dependency of `task` is completed. */
export function dependenciesMet(task: Task, byId: Map<string, Task>): boolean {
  return task.dependencies.every((id) => byId.get(id)?.status === "completed");
}

/** True when a dependency of `task` reached a dead end. */
export function dependencyDeadEnd(task: Task, byId: Map<string, Task>): Task | undefined {
  for (const id of task.dependencies) {
    const dep = byId.get(id);
    if (dep && DEAD_END_STATUSES.has(dep.status)) return dep;
  }
  return undefined;
}
