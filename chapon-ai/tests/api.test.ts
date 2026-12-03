import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "@/server/snapshot";

// Force the offline simulator and dev access before the runtime singleton is created.
vi.stubEnv("CHAPON_LLM", "offline");
vi.stubEnv("CHAPON_AUTH_MODE", "dev");

const { GET: health } = await import("@/app/api/health/route");
const { GET: state } = await import("@/app/api/state/route");
const { POST: createMission } = await import("@/app/api/missions/route");
const { POST: runMission } = await import("@/app/api/missions/[id]/run/route");
const { POST: decide } = await import("@/app/api/approvals/[id]/route");
const { POST: addKnowledge } = await import("@/app/api/knowledge/route");
const { PATCH: setKnowledge } = await import("@/app/api/knowledge/[id]/route");

const url = (path: string) => `http://localhost${path}`;
const post = (path: string, body?: unknown) =>
  new Request(url(path), { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
const params = (id: string) => ({ params: Promise.resolve({ id }) });

async function snapshot(): Promise<Snapshot> {
  return (await state(new Request(url("/api/state")))).json();
}

describe("Command Center API (offline simulator, in-memory store)", () => {
  beforeAll(() => {
    expect(process.env.CHAPON_LLM).toBe("offline");
  });

  it("reports health without secrets", async () => {
    const body = await (await health()).json();
    expect(body).toMatchObject({ ok: true, provider: "offline", providerLive: false, storage: "memory", authMode: "dev" });
  });

  it("validates input", async () => {
    expect((await createMission(post("/api/missions", { instruction: "" }))).status).toBe(400);
    expect((await createMission(new Request(url("/api/missions"), { method: "POST", body: "not json" }))).status).toBe(400);
    expect((await runMission(post("/api/missions/nope/run"), params("nope"))).status).toBe(404);
  });

  it("drives a mission from instruction to approval to executive report", async () => {
    const created = await createMission(
      post("/api/missions", { instruction: "Prospect 5 Monaco hotels and send them an outreach email about KŌMØ Motion" }),
    );
    expect(created.status).toBe(200);
    const { mission } = await created.json();
    expect(mission.status).toBe("in_progress");

    let status = mission.status;
    for (let i = 0; i < 20 && status === "in_progress"; i++) {
      status = (await (await runMission(post(`/api/missions/${mission.id}/run?steps=1`), params(mission.id))).json()).mission.status;
    }
    expect(status).toBe("awaiting_approval");

    const pending = (await snapshot()).approvals.filter((a) => a.status === "pending");
    expect(pending).toHaveLength(1);
    expect(pending[0]!.actionType).toBe("external_communication");

    expect((await decide(post(`/api/approvals/${pending[0]!.id}`, { decision: "maybe" }), params(pending[0]!.id))).status).toBe(400);
    const decided = await decide(post(`/api/approvals/${pending[0]!.id}`, { decision: "approved", note: "OK" }), params(pending[0]!.id));
    expect(decided.status).toBe(200);
    const again = await decide(post(`/api/approvals/${pending[0]!.id}`, { decision: "rejected" }), params(pending[0]!.id));
    expect(again.status).toBe(409);

    for (let i = 0; i < 20 && status !== "completed"; i++) {
      status = (await (await runMission(post(`/api/missions/${mission.id}/run`), params(mission.id))).json()).mission.status;
    }
    expect(status).toBe("completed");

    const snap = await snapshot();
    const done = snap.missions.find((m) => m.id === mission.id)!;
    expect(done.report).toContain("Offline simulation");
    expect(snap.notifications.some((n) => n.channel === "#approvals")).toBe(true);
    expect(snap.agents).toHaveLength(7);
  });

  it("records founder knowledge and lets the founder promote agent knowledge", async () => {
    const res = await addKnowledge(
      post("/api/knowledge", { domain: "komo", statement: "KŌMØ Motion bilan is priced at 150 EUR.", status: "verified_fact" }),
    );
    expect(res.status).toBe(200);
    const hypothesis = (await snapshot()).knowledge.find((k) => k.status === "hypothesis")!;
    const patch = new Request(url(`/api/knowledge/${hypothesis.id}`), {
      method: "PATCH",
      body: JSON.stringify({ status: "validated_decision" }),
    });
    expect((await setKnowledge(patch, params(hypothesis.id))).status).toBe(200);
    const bad = new Request(url(`/api/knowledge/${hypothesis.id}`), { method: "PATCH", body: JSON.stringify({ status: "hypothesis" }) });
    expect((await setKnowledge(bad, params(hypothesis.id))).status).toBe(400);
  });
});
