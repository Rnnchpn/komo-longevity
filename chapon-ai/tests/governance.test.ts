import { describe, expect, it } from "vitest";
import { AGENTS, listAgents } from "@/core/agents";
import { APPROVAL_REQUIRED, canPerform, requiresApproval } from "@/core/governance";
import { validatePlanGraph } from "@/core/graph";
import { ACTION_TYPES, AGENT_IDS } from "@/core/types";

describe("agents", () => {
  it("defines the CEO, the six chiefs and the Challenger, each with instructions, permissions and deliverables", () => {
    expect(listAgents().map((a) => a.code)).toEqual(["CEO", "CMO", "CSO", "CRO", "CPO", "COO", "CHL"]);
    for (const id of AGENT_IDS) {
      const agent = AGENTS[id];
      expect(agent.instructions.length).toBeGreaterThan(50);
      expect(agent.allowedActions.length).toBeGreaterThan(0);
      expect(agent.deliverables.length).toBeGreaterThan(0);
    }
  });

  it("keeps the Challenger independent: analysis only, no knowledge writes", () => {
    expect(AGENTS.challenger.knowledgeWrite).toEqual([]);
    expect(AGENTS.challenger.allowedActions.some((a) => requiresApproval(a))).toBe(false);
  });

  it("gives health-data operations only to the CSO", () => {
    const holders = listAgents().filter((a) => a.allowedActions.includes("health_data_operation"));
    expect(holders.map((a) => a.id)).toEqual(["cso"]);
  });
});

describe("governance", () => {
  it("requires approval for exactly the actions listed in the master prompt §12", () => {
    expect([...APPROVAL_REQUIRED].sort()).toEqual(
      [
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
      ].sort(),
    );
    const autonomous = ACTION_TYPES.filter((a) => !requiresApproval(a));
    expect(autonomous).toContain("research");
    expect(autonomous).toContain("draft_communication");
  });

  it("refuses actions outside an agent's permissions", () => {
    expect(canPerform("cro", "contract")).toEqual({ allowed: true });
    const denied = canPerform("cmo", "payment");
    expect(denied.allowed).toBe(false);
    expect(canPerform("challenger", "external_communication").allowed).toBe(false);
  });
});

describe("plan graph validation", () => {
  it("accepts a DAG and returns a topological order", () => {
    const result = validatePlanGraph([
      { ref: "C", dependsOn: ["A", "B"] },
      { ref: "A", dependsOn: [] },
      { ref: "B", dependsOn: ["A"] },
    ]);
    expect(result).toEqual({ ok: true, order: ["A", "B", "C"] });
  });

  it("reports duplicates, unknown refs, self-dependencies and cycles", () => {
    expect(validatePlanGraph([{ ref: "A", dependsOn: [] }, { ref: "A", dependsOn: [] }])).toMatchObject({ ok: false });
    expect(validatePlanGraph([{ ref: "A", dependsOn: ["Z"] }])).toMatchObject({ ok: false });
    expect(validatePlanGraph([{ ref: "A", dependsOn: ["A"] }])).toMatchObject({ ok: false });
    const cycle = validatePlanGraph([
      { ref: "A", dependsOn: ["C"] },
      { ref: "B", dependsOn: ["A"] },
      { ref: "C", dependsOn: ["B"] },
    ]);
    expect(cycle.ok).toBe(false);
    if (!cycle.ok) expect(cycle.errors[0]).toMatch(/cycle/);
  });
});
