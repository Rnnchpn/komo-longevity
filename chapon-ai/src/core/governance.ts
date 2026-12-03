import { AGENTS } from "./agents";
import type { ActionType, AgentId, KnowledgeItem, KnowledgeStatus } from "./types";

/**
 * Actions whose result can never be released without the founder
 * (master prompt §12, "Human approval is mandatory for").
 */
export const APPROVAL_REQUIRED: ReadonlySet<ActionType> = new Set<ActionType>([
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
]);

export const APPROVAL_REASONS: Partial<Record<ActionType, string>> = {
  payment: "Payments require founder approval.",
  financial_commitment: "Financial commitments require founder approval.",
  contract: "Contracts and signatures require founder approval.",
  pricing_change: "Pricing changes require founder approval.",
  legal_commitment: "Legal commitments require founder approval.",
  external_communication: "External communications require founder approval.",
  scientific_claim: "Scientific claims must be validated by the founder before use.",
  health_data_operation: "Operations on health data require founder approval.",
  production_change: "Production changes require founder approval.",
  irreversible_action: "Irreversible actions require founder approval.",
};

export function requiresApproval(action: ActionType): boolean {
  return APPROVAL_REQUIRED.has(action);
}

export type PermissionCheck = { allowed: true } | { allowed: false; reason: string };

export function canPerform(agentId: AgentId, action: ActionType): PermissionCheck {
  const agent = AGENTS[agentId];
  if (agent.allowedActions.includes(action)) return { allowed: true };
  return {
    allowed: false,
    reason: `${agent.code} is not permitted to perform "${action}". Reassign the task or change the agent's permissions.`,
  };
}

/** Statuses an agent may assign to knowledge it proposes. */
export const AGENT_KNOWLEDGE_STATUSES: ReadonlySet<KnowledgeStatus> = new Set<KnowledgeStatus>([
  "hypothesis",
  "recommendation",
]);

/** Statuses that only the founder can grant. */
export const FOUNDER_ONLY_STATUSES: ReadonlySet<KnowledgeStatus> = new Set<KnowledgeStatus>([
  "verified_fact",
  "validated_decision",
]);

/**
 * Agents see knowledge in the domains they may read, never health-restricted
 * items, and never obsolete items (those are kept for audit only).
 */
export function visibleKnowledgeFor(agentId: AgentId, items: KnowledgeItem[]): KnowledgeItem[] {
  const agent = AGENTS[agentId];
  return items.filter(
    (item) =>
      agent.knowledgeRead.includes(item.domain) &&
      item.sensitivity !== "health_restricted" &&
      item.status !== "obsolete",
  );
}

export function canWriteKnowledge(agentId: AgentId, domain: KnowledgeItem["domain"]): boolean {
  return AGENTS[agentId].knowledgeWrite.includes(domain);
}
