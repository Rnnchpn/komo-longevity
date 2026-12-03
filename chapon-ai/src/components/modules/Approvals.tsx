"use client";

import { useState } from "react";
import type { Approval } from "@/core/types";
import { Chip, Deliverable, Empty, Section, time } from "../ui";
import type { ModuleProps } from "./types";

export function Approvals({ snap, actions }: ModuleProps) {
  const pending = snap.approvals.filter((a) => a.status === "pending");
  const decided = snap.approvals.filter((a) => a.status !== "pending");
  return (
    <div className="stack">
      <Section title={`Approval queue (${pending.length})`}>
        {pending.length ? (
          <div className="stack">
            {pending.map((a) => (
              <PendingApproval key={a.id} approval={a} snap={snap} actions={actions} />
            ))}
          </div>
        ) : (
          <Empty>Nothing waits for you. Gated actions (payments, contracts, external messages…) will appear here.</Empty>
        )}
      </Section>
      <Section title="Decisions">
        {decided.length ? (
          <ul className="list plain">
            {decided.map((a) => (
              <li key={a.id}>
                <Chip value={a.status} /> {a.title} <span className="muted">· {a.actionType.replaceAll("_", " ")} · {a.decidedAt ? time(a.decidedAt) : ""}</span>
                {a.decisionNote ? <span className="muted"> — “{a.decisionNote}”</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No decision yet.</Empty>
        )}
      </Section>
    </div>
  );
}

function PendingApproval({ approval, snap, actions }: ModuleProps & { approval: Approval }) {
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const mission = snap.missions.find((m) => m.id === approval.missionId);
  const decide = async (decision: "approved" | "rejected") => {
    setSending(true);
    try {
      await actions.decide(approval.id, decision, note || undefined);
    } finally {
      setSending(false);
    }
  };
  return (
    <article className="card approval">
      <header className="row between">
        <div>
          <h3>{approval.title}</h3>
          <p className="muted">
            {approval.requestedBy.toUpperCase()} · <span className="tag tag-gated">{approval.actionType.replaceAll("_", " ")}</span> ·{" "}
            {time(approval.createdAt)}
          </p>
          {mission ? <p className="muted">Mission: {mission.objective}</p> : null}
        </div>
      </header>
      <p className="warn-text">{approval.reason}</p>
      <Deliverable text={approval.payload} />
      <p className="muted small-print">
        Approving releases the deliverable. No email, payment or publication is sent by CHAPON AI yet: connectors arrive in
        Phase 5, so release is recorded and the action stays yours to perform.
      </p>
      <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the record (optional)" rows={2} />
      <div className="row">
        <button type="button" className="primary" disabled={sending} onClick={() => decide("approved")}>
          Approve
        </button>
        <button type="button" className="danger" disabled={sending} onClick={() => decide("rejected")}>
          Reject
        </button>
      </div>
    </article>
  );
}
