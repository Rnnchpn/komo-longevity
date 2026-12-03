import { z } from "zod";
import { ACTION_TYPES, AGENT_IDS, KNOWLEDGE_DOMAINS, PRIORITIES } from "@/core/types";

/**
 * Structured outputs returned by the model. The same schemas validate the
 * Claude provider (via structured outputs) and the offline provider.
 *
 * Numeric limits (number of tasks, lengths) are enforced in code by the
 * orchestrator rather than in the schema.
 */

export const PlannedTaskSchema = z.object({
  ref: z.string().describe('Short unique reference such as "T1".'),
  title: z.string(),
  owner: z.enum(AGENT_IDS).describe("The single agent accountable for the task."),
  objective: z.string(),
  priority: z.enum(PRIORITIES),
  actionType: z
    .enum(ACTION_TYPES)
    .describe("The true nature of the action. Gated actions are released only by the founder."),
  expectedDeliverable: z.string().describe("The concrete, checkable output of the task."),
  dependsOn: z.array(z.string()).describe("Refs of tasks whose deliverables this task needs."),
  deadline: z.string().nullable().describe("ISO date if the founder gave one, otherwise null."),
});

export const PlanSchema = z.object({
  objective: z.string().describe("The mission objective, restated precisely."),
  summary: z.string().describe("Two or three sentences: approach, owners, what needs founder approval."),
  priority: z.enum(PRIORITIES),
  tasks: z.array(PlannedTaskSchema),
});
export type Plan = z.infer<typeof PlanSchema>;
export type PlannedTask = z.infer<typeof PlannedTaskSchema>;

export const TaskResultSchema = z.object({
  summary: z.string().describe("One or two sentences for the founder."),
  deliverable: z.string().describe("The full deliverable in Markdown."),
  knowledge: z
    .array(
      z.object({
        domain: z.enum(KNOWLEDGE_DOMAINS),
        status: z.enum(["hypothesis", "recommendation"]),
        statement: z.string(),
      }),
    )
    .describe("Reusable learnings. Never present them as verified facts."),
  followUps: z.array(z.string()).describe("Suggested next steps for the founder to consider."),
  confidence: z.enum(["low", "medium", "high"]),
});
export type TaskResult = z.infer<typeof TaskResultSchema>;

export const MissionReportSchema = z.object({
  headline: z.string(),
  report: z
    .string()
    .describe("Markdown executive report: completed, pending approval, failed or blocked, risks, next actions."),
});
export type MissionReport = z.infer<typeof MissionReportSchema>;
