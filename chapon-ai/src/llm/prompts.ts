import { AGENTS, listAgents } from "@/core/agents";
import { APPROVAL_REQUIRED } from "@/core/governance";
import type { KnowledgeItem, Task } from "@/core/types";
import type { ExecuteInput, PlanInput, ReportInput } from "./provider";

/**
 * Prompt construction, shared by every provider. Stable text comes first so
 * the Claude provider can cache it; per-request content comes last.
 */

const STATUS_LABEL: Record<KnowledgeItem["status"], string> = {
  verified_fact: "VERIFIED FACT",
  validated_decision: "VALIDATED DECISION",
  completed_action: "COMPLETED ACTION",
  recommendation: "RECOMMENDATION (not validated)",
  hypothesis: "HYPOTHESIS (not validated)",
  obsolete: "OBSOLETE",
};

export function renderKnowledge(items: KnowledgeItem[]): string {
  if (!items.length) return "No institutional knowledge is recorded yet for your domains.";
  return items.map((k) => `- [${STATUS_LABEL[k.status]} · ${k.domain}] ${k.statement}`).join("\n");
}

/** Stable description of the organisation, used in the CEO planning prompt. */
export function renderRoster(): string {
  return listAgents()
    .map(
      (a) =>
        `- ${a.id} (${a.code}, ${a.name}): ${a.mission} Responsibilities: ${a.responsibilities.join("; ")}. ` +
        `Permitted actions: ${a.allowedActions.join(", ")}.`,
    )
    .join("\n");
}

export function planningSystemPrompt(): string {
  return `${AGENTS.ceo.instructions}

Organisation:
${renderRoster()}

Action types that need founder approval before release: ${[...APPROVAL_REQUIRED].join(", ")}.

Planning rules:
- Only assign a task to an agent whose permitted actions include the task's action type.
- Dependencies must reference refs from the same plan and must not form a cycle.
- Do not add a Challenger review: the system adds one automatically.
- Do not plan work that needs systems CHAPON AI cannot reach yet (sending emails, posting, payments); plan the
  preparation and mark the release with the correct gated action type instead.`;
}

export function planningUserPrompt(input: PlanInput): string {
  return `Founder instruction:
"""
${input.instruction}
"""

Use at most ${input.maxTasks} tasks.

Institutional knowledge available to you:
${renderKnowledge(input.knowledge)}`;
}

export function executionSystemPrompt(input: Pick<ExecuteInput, "agent">): string {
  const a = input.agent;
  return `${a.instructions}

Your responsibilities: ${a.responsibilities.join("; ")}.
Your measurable deliverables: ${a.deliverables.join("; ")}.

Output rules:
- Produce the complete deliverable in Markdown. Be concrete and specific; no filler.
- You cannot browse, send, post or pay. If information is missing, state the assumption or the open question.
- Knowledge you propose is recorded as a hypothesis or recommendation, never as a fact.
- Do not ask other agents to do more work; list follow-ups for the founder instead.`;
}

function renderDependency(t: Task): string {
  return `### ${t.ref} — ${t.title} (by ${AGENTS[t.owner].code})\n${t.deliverable ?? "(no deliverable)"}`;
}

export function executionUserPrompt(input: ExecuteInput): string {
  const { mission, task, dependencies, knowledge } = input;
  const deps = dependencies.length
    ? dependencies.map(renderDependency).join("\n\n")
    : "None.";
  return `Mission objective: ${mission.objective}

Your task (${task.ref}): ${task.title}
Objective: ${task.objective}
Expected deliverable: ${task.expectedDeliverable}
Action type: ${task.actionType}${APPROVAL_REQUIRED.has(task.actionType) ? " (the founder reviews it before release)" : ""}
Priority: ${task.priority}${task.deadline ? `\nDeadline: ${task.deadline}` : ""}

Deliverables from the tasks you depend on:
${deps}

Institutional knowledge available to you:
${renderKnowledge(knowledge)}`;
}

export function reportSystemPrompt(): string {
  return `${AGENTS.ceo.instructions}

Write the consolidated executive report for the founder. Separate clearly: completed, awaiting founder approval,
failed or blocked, key risks (include the Challenger's verdict if present), and recommended next actions.
Only report what the task records show. Do not invent results.`;
}

export function reportUserPrompt(input: ReportInput): string {
  const lines = input.tasks.map(
    (t) =>
      `- ${t.ref} [${t.status}] ${t.title} — owner ${AGENTS[t.owner].code}, action ${t.actionType}.` +
      (t.summary ? ` Summary: ${t.summary}` : "") +
      (t.blockedReason ? ` Reason: ${t.blockedReason}` : ""),
  );
  const challenger = input.tasks.find((t) => t.owner === "challenger" && t.deliverable);
  return `Mission: ${input.mission.objective}
Plan summary: ${input.mission.planSummary ?? "—"}

Task records:
${lines.join("\n")}
${challenger ? `\nChallenger review:\n${challenger.deliverable}` : ""}`;
}
