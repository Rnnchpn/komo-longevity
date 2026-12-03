import { describe, expect, it } from "vitest";
import { OFFLINE_BANNER } from "@/llm/offline";
import { fatal, plan, result, retryable, runToRest, ScriptedProvider, setup, task } from "./helpers";

describe("orchestrator — planning", () => {
  it("turns an instruction into a mission with fully specified tasks and an automatic Challenger review", async () => {
    const llm = new ScriptedProvider(
      plan([task({ ref: "T1", owner: "cso" }), task({ ref: "T2", owner: "cro", dependsOn: ["T1"] })]),
    );
    const { orchestrator, store } = setup(llm);

    const mission = await orchestrator.submitInstruction("Find 10 hotel partners for KŌMØ Motion", "founder");
    const tasks = await store.listTasks({ missionId: mission.id });

    expect(mission.status).toBe("in_progress");
    expect(tasks.map((t) => t.ref)).toEqual(["T1", "T2", "CHL"]);
    for (const t of tasks) {
      // Master prompt §5: every task has these fields.
      expect(t.id).toBeTruthy();
      expect(t.owner).toBeTruthy();
      expect(t.objective).toBeTruthy();
      expect(t.priority).toBeTruthy();
      expect(t.status).toBeTruthy();
      expect(t.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(t).toHaveProperty("deadline");
      expect(Array.isArray(t.dependencies)).toBe(true);
      expect(t.expectedDeliverable).toBeTruthy();
      expect(t.log.length).toBeGreaterThan(0);
    }
    const [t1, t2, chl] = tasks;
    expect(t1!.status).toBe("ready");
    expect(t2!.status).toBe("pending");
    expect(t2!.dependencies).toEqual([t1!.id]);
    expect(chl!.owner).toBe("challenger");
    expect(chl!.dependencies).toEqual([t1!.id, t2!.id]);
  });

  it("does not add a Challenger review to a single autonomous task", async () => {
    const { orchestrator, store } = setup(new ScriptedProvider(plan([task({ ref: "T1", owner: "coo" })])));
    const mission = await orchestrator.submitInstruction("Summarise this week's operations", "founder");
    expect((await store.listTasks({ missionId: mission.id })).map((t) => t.owner)).toEqual(["coo"]);
  });

  it("rejects plans with a dependency cycle", async () => {
    const llm = new ScriptedProvider(
      plan([task({ ref: "T1", owner: "cso", dependsOn: ["T2"] }), task({ ref: "T2", owner: "cro", dependsOn: ["T1"] })]),
    );
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    expect(mission.status).toBe("failed");
    expect(mission.report).toMatch(/cycle/i);
    expect(await store.listTasks({ missionId: mission.id })).toEqual([]);
  });

  it("rejects plans that exceed the task limit", async () => {
    const tasks = Array.from({ length: 4 }, (_, i) => task({ ref: `T${i + 1}`, owner: "cmo" }));
    const { orchestrator } = setup(new ScriptedProvider(plan(tasks)), { maxTasksPerMission: 3 });
    const mission = await orchestrator.submitInstruction("x", "founder");
    expect(mission.status).toBe("failed");
    expect(mission.report).toMatch(/limit is 3/);
  });

  it("fails the mission cleanly when planning errors", async () => {
    const { orchestrator, store } = setup(new ScriptedProvider(fatal("Claude declined this request")));
    const mission = await orchestrator.submitInstruction("x", "founder");
    expect(mission.status).toBe("failed");
    expect(mission.report).toMatch(/declined/);
    expect((await store.listNotifications()).some((n) => n.channel === "#critical-alerts")).toBe(true);
  });

  it("blocks a task whose owner lacks the permission, and everything downstream of it", async () => {
    const llm = new ScriptedProvider(
      plan([
        task({ ref: "T1", owner: "cmo", actionType: "payment" }),
        task({ ref: "T2", owner: "cro", dependsOn: ["T1"] }),
      ]),
    );
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    const [t1, t2, chl] = await store.listTasks({ missionId: mission.id });
    expect(t1!.status).toBe("blocked");
    expect(t1!.blockedReason).toMatch(/not permitted/);
    expect(t2!.status).toBe("blocked");
    expect(chl!.status).toBe("blocked");
    expect(mission.status).toBe("failed");
  });

  it("refuses empty or oversized instructions", async () => {
    const { orchestrator } = setup(undefined, { maxInstructionLength: 10 });
    await expect(orchestrator.submitInstruction("   ", "founder")).rejects.toThrow(/empty/);
    await expect(orchestrator.submitInstruction("x".repeat(11), "founder")).rejects.toThrow(/exceeds/);
  });
});

describe("orchestrator — execution", () => {
  it("runs the DAG in dependency order, passes upstream deliverables, and closes with a CEO report", async () => {
    const llm = new ScriptedProvider(
      plan([task({ ref: "T1", owner: "cso" }), task({ ref: "T2", owner: "cro", dependsOn: ["T1"] })]),
    );
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    const done = await runToRest(orchestrator, mission.id);

    expect(done.status).toBe("completed");
    expect(done.report).toContain("Report");
    expect(llm.executeCalls.map((c) => c.task.ref)).toEqual(["T1", "T2", "CHL"]);
    expect(llm.executeCalls[1]!.dependencies.map((d) => d.ref)).toEqual(["T1"]);
    expect(llm.executeCalls[1]!.dependencies[0]!.deliverable).toBe("# Done: Task T1");
    expect(llm.executeCalls[2]!.dependencies.map((d) => d.ref)).toEqual(["T1", "T2"]);

    const tasks = await store.listTasks({ missionId: mission.id });
    expect(tasks.every((t) => t.status === "completed")).toBe(true);
    expect(tasks[0]!.log.some((l) => l.usage?.outputTokens === 50)).toBe(true);
  });

  it("never executes more tasks than the step budget per run", async () => {
    const tasks = [task({ ref: "T1", owner: "cso" }), task({ ref: "T2", owner: "cro" }), task({ ref: "T3", owner: "cmo" })];
    const llm = new ScriptedProvider(plan(tasks));
    const { orchestrator } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    const after = await orchestrator.runMission(mission.id, "founder", 1);
    expect(llm.executeCalls).toHaveLength(1);
    expect(after.status).toBe("in_progress");
  });

  it("retries retryable failures, then succeeds", async () => {
    const llm = new ScriptedProvider(plan([task({ ref: "T1", owner: "coo" })]), (input, call) =>
      call < 3 ? retryable() : result(`Done ${input.task.ref}`),
    );
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    const done = await runToRest(orchestrator, mission.id);
    const [t1] = await store.listTasks({ missionId: mission.id });
    expect(done.status).toBe("completed");
    expect(t1!.attempts).toBe(3);
    expect(t1!.log.filter((l) => l.event === "attempt_failed")).toHaveLength(2);
  });

  it("marks a task failed after max attempts and blocks its dependents", async () => {
    const llm = new ScriptedProvider(
      plan([task({ ref: "T1", owner: "cso" }), task({ ref: "T2", owner: "cro", dependsOn: ["T1"] })]),
      (input) => (input.task.ref === "T1" ? retryable() : result("ok")),
    );
    const { orchestrator, store } = setup(llm, { maxAttempts: 2 });
    const mission = await orchestrator.submitInstruction("x", "founder");
    const done = await runToRest(orchestrator, mission.id);
    const [t1, t2, chl] = await store.listTasks({ missionId: mission.id });
    expect(t1!.status).toBe("failed");
    expect(t1!.attempts).toBe(2);
    expect(t2!.status).toBe("blocked");
    expect(chl!.status).toBe("blocked");
    expect(done.status).toBe("failed");
    expect((await store.listNotifications()).some((n) => n.channel === "#critical-alerts")).toBe(true);
  });

  it("does not retry non-retryable errors", async () => {
    const llm = new ScriptedProvider(plan([task({ ref: "T1", owner: "cso" })]), () => fatal());
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    await runToRest(orchestrator, mission.id);
    const [t1] = await store.listTasks({ missionId: mission.id });
    expect(t1!.status).toBe("failed");
    expect(t1!.attempts).toBe(1);
  });
});

describe("orchestrator — governance and approvals", () => {
  const gated = () =>
    new ScriptedProvider(
      plan([
        task({ ref: "T1", owner: "cro", actionType: "analysis" }),
        task({ ref: "T2", owner: "cro", actionType: "external_communication", dependsOn: ["T1"] }),
      ]),
      (input) =>
        result(`Done ${input.task.ref}`, {
          knowledge: [{ domain: "commercial", status: "recommendation", statement: `Learned in ${input.task.ref}` }],
        }),
    );

  it("holds a gated deliverable for founder approval and releases it on approval", async () => {
    const { orchestrator, store } = setup(gated());
    const mission = await orchestrator.submitInstruction("Email 5 hotels", "founder");
    const waiting = await runToRest(orchestrator, mission.id);

    expect(waiting.status).toBe("awaiting_approval");
    const approvals = await store.listApprovals({ status: "pending" });
    expect(approvals).toHaveLength(1);
    expect(approvals[0]!.actionType).toBe("external_communication");
    expect(approvals[0]!.payload).toBe("# Done T2");
    // Knowledge from the gated task is not stored before release.
    expect((await store.listKnowledge()).some((k) => k.statement === "Learned in T2")).toBe(false);

    await orchestrator.decideApproval(approvals[0]!.id, "approved", "founder", "Go");
    const done = await runToRest(orchestrator, mission.id);
    expect(done.status).toBe("completed");
    const knowledge = await store.listKnowledge();
    expect(knowledge.find((k) => k.statement === "Learned in T2")?.status).toBe("recommendation");
    expect(knowledge.filter((k) => k.status === "completed_action")).toHaveLength(3);
  });

  it("blocks downstream work when the founder rejects a release", async () => {
    const { orchestrator, store } = setup(gated());
    const mission = await orchestrator.submitInstruction("Email 5 hotels", "founder");
    await runToRest(orchestrator, mission.id);
    const [approval] = await store.listApprovals({ status: "pending" });
    await orchestrator.decideApproval(approval!.id, "rejected", "founder", "Wrong tone");
    const done = await runToRest(orchestrator, mission.id);
    const tasks = await store.listTasks({ missionId: mission.id });
    expect(tasks.find((t) => t.ref === "T2")!.status).toBe("rejected");
    expect(tasks.find((t) => t.ref === "T2")!.blockedReason).toMatch(/Wrong tone/);
    expect(tasks.find((t) => t.ref === "CHL")!.status).toBe("blocked");
    expect(done.status).toBe("completed"); // T1 completed; the report records the rest
  });

  it("refuses to decide an approval twice", async () => {
    const { orchestrator, store } = setup(gated());
    const mission = await orchestrator.submitInstruction("Email 5 hotels", "founder");
    await runToRest(orchestrator, mission.id);
    const [approval] = await store.listApprovals({ status: "pending" });
    await orchestrator.decideApproval(approval!.id, "approved", "founder");
    await expect(orchestrator.decideApproval(approval!.id, "rejected", "founder")).rejects.toThrow(/already approved/);
  });

  it("drops knowledge an agent proposes outside its write domains", async () => {
    const llm = new ScriptedProvider(plan([task({ ref: "T1", owner: "cmo" })]), () =>
      result("ok", {
        knowledge: [
          { domain: "science", status: "hypothesis", statement: "Out of scope" },
          { domain: "marketing", status: "hypothesis", statement: "In scope" },
        ],
      }),
    );
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    await runToRest(orchestrator, mission.id);
    const statements = (await store.listKnowledge()).map((k) => k.statement);
    expect(statements).toContain("In scope");
    expect(statements).not.toContain("Out of scope");
  });

  it("cancels a mission, its open tasks and its pending approvals", async () => {
    const { orchestrator, store } = setup(gated());
    const mission = await orchestrator.submitInstruction("Email 5 hotels", "founder");
    await runToRest(orchestrator, mission.id);
    const cancelled = await orchestrator.cancelMission(mission.id, "founder");
    expect(cancelled.status).toBe("cancelled");
    expect(await store.listApprovals({ status: "pending" })).toHaveLength(0);
    const statuses = (await store.listTasks({ missionId: mission.id })).map((t) => t.status);
    expect(statuses).toEqual(["completed", "cancelled", "cancelled"]);
    await expect(orchestrator.runMission(mission.id, "founder")).resolves.toMatchObject({ status: "cancelled" });
  });

  it("writes an append-only audit trail", async () => {
    const { orchestrator, store } = setup(gated());
    const mission = await orchestrator.submitInstruction("Email 5 hotels", "founder");
    await runToRest(orchestrator, mission.id);
    const actions = (await store.listAudit()).map((e) => e.action);
    expect(actions).toEqual(expect.arrayContaining(["mission.created", "mission.planned", "task.started", "task.completed", "approval.requested"]));
  });
});

describe("orchestrator — knowledge core", () => {
  it("lets only the founder promote agent knowledge, and never a completed action", async () => {
    const llm = new ScriptedProvider(plan([task({ ref: "T1", owner: "cso" })]), () =>
      result("ok", { knowledge: [{ domain: "science", status: "hypothesis", statement: "H1" }] }),
    );
    const { orchestrator, store } = setup(llm);
    const mission = await orchestrator.submitInstruction("x", "founder");
    await runToRest(orchestrator, mission.id);
    const items = await store.listKnowledge();
    const h1 = items.find((k) => k.statement === "H1")!;
    const action = items.find((k) => k.status === "completed_action")!;

    await expect(orchestrator.setKnowledgeStatus(h1.id, "verified_fact", "founder")).resolves.toMatchObject({
      status: "verified_fact",
    });
    await expect(orchestrator.setKnowledgeStatus(action.id, "verified_fact", "founder")).rejects.toThrow(/Cannot change/);
    await expect(orchestrator.setKnowledgeStatus(action.id, "obsolete", "founder")).resolves.toMatchObject({ status: "obsolete" });
    await expect(
      orchestrator.addFounderKnowledge({ domain: "operations", status: "completed_action", statement: "x" }, "founder"),
    ).rejects.toThrow(/recorded by the system/);
  });

  it("never shows health-restricted or obsolete knowledge to agents", async () => {
    const llm = new ScriptedProvider(plan([task({ ref: "T1", owner: "cso" })]));
    const { orchestrator } = setup(llm);
    await orchestrator.addFounderKnowledge(
      { domain: "science", status: "verified_fact", statement: "Visible fact" },
      "founder",
    );
    await orchestrator.addFounderKnowledge(
      { domain: "science", status: "verified_fact", statement: "Patient detail", sensitivity: "health_restricted" },
      "founder",
    );
    await orchestrator.addFounderKnowledge(
      { domain: "commercial", status: "verified_fact", statement: "Commercial fact" },
      "founder",
    );
    const mission = await orchestrator.submitInstruction("x", "founder");
    await runToRest(orchestrator, mission.id);
    const seen = llm.executeCalls[0]!.knowledge.map((k) => k.statement);
    expect(seen).toEqual(["Visible fact"]);
  });
});

describe("orchestrator — offline simulator end to end", () => {
  it("runs a full mission without any network access and labels the output as simulated", async () => {
    const { orchestrator, store } = setup();
    const mission = await orchestrator.submitInstruction(
      "Research the evidence on gait speed and prepare an email to 5 Riviera hotels proposing KŌMØ Motion",
      "founder",
    );
    expect(mission.provider).toBe("offline");
    await runToRest(orchestrator, mission.id);
    const [approval] = await store.listApprovals({ status: "pending" });
    expect(approval?.actionType).toBe("external_communication");
    await orchestrator.decideApproval(approval!.id, "approved", "founder");
    const done = await runToRest(orchestrator, mission.id);
    expect(done.status).toBe("completed");
    expect(done.report).toContain(OFFLINE_BANNER);
    const tasks = await store.listTasks({ missionId: mission.id });
    expect(tasks.every((t) => t.deliverable?.startsWith(OFFLINE_BANNER))).toBe(true);
  });
});
