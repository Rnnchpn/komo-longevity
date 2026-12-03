"use client";

import { useState } from "react";
import { KNOWLEDGE_DOMAINS, KNOWLEDGE_STATUSES } from "@/core/types";
import { Chip, Empty, Section, time } from "../ui";
import type { ModuleProps } from "./types";

const FOUNDER_STATUSES = ["verified_fact", "validated_decision", "recommendation", "hypothesis"] as const;

export function Knowledge({ snap, actions }: ModuleProps) {
  const [domain, setDomain] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const items = snap.knowledge.filter(
    (k) => (domain === "all" || k.domain === domain) && (status === "all" || k.status === status),
  );

  return (
    <div className="stack">
      <Section title="CHAPON Knowledge Core">
        <p className="muted">
          Agent output enters as hypothesis or recommendation. Only you can make it a verified fact or a validated decision.
          Health-restricted items are never shown to agents.
        </p>
        <div className="row wrap">
          <select value={domain} onChange={(e) => setDomain(e.target.value)} aria-label="Domain">
            <option value="all">All domains</option>
            {KNOWLEDGE_DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="all">All statuses</option>
            {KNOWLEDGE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>
        {items.length ? (
          <ul className="list plain knowledge">
            {items.map((k) => (
              <li key={k.id}>
                <div className="row between wrap">
                  <span>
                    <Chip value={k.status} /> <span className="tag">{k.domain}</span>
                    {k.sensitivity !== "internal" ? <span className="tag tag-gated">{k.sensitivity.replaceAll("_", " ")}</span> : null}
                  </span>
                  <span className="muted small-print">
                    {k.source.kind === "agent" ? k.source.agentId.toUpperCase() : k.source.kind} · {time(k.createdAt)}
                  </span>
                </div>
                <p>{k.statement}</p>
                <div className="row">
                  {k.status === "hypothesis" || k.status === "recommendation" ? (
                    <>
                      <button type="button" className="ghost small" onClick={() => actions.setKnowledgeStatus(k.id, "verified_fact")}>
                        Verify as fact
                      </button>
                      <button type="button" className="ghost small" onClick={() => actions.setKnowledgeStatus(k.id, "validated_decision")}>
                        Validate as decision
                      </button>
                    </>
                  ) : null}
                  {k.status !== "obsolete" ? (
                    <button type="button" className="ghost small" onClick={() => actions.setKnowledgeStatus(k.id, "obsolete")}>
                      Mark obsolete
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No knowledge matches these filters.</Empty>
        )}
      </Section>
      <AddKnowledge actions={actions} />
    </div>
  );
}

function AddKnowledge({ actions }: Pick<ModuleProps, "actions">) {
  const [form, setForm] = useState({ domain: "institution", status: "verified_fact", sensitivity: "internal", statement: "" });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });
  return (
    <Section title="Record founder knowledge">
      <div className="form">
        <div className="row wrap">
          <select value={form.domain} onChange={set("domain")} aria-label="Domain">
            {KNOWLEDGE_DOMAINS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <select value={form.status} onChange={set("status")} aria-label="Status">
            {FOUNDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          <select value={form.sensitivity} onChange={set("sensitivity")} aria-label="Sensitivity">
            <option value="internal">internal</option>
            <option value="confidential">confidential</option>
            <option value="health_restricted">health restricted (hidden from agents)</option>
          </select>
        </div>
        <textarea value={form.statement} onChange={set("statement")} rows={3} placeholder="A fact, decision or hypothesis the organisation should know." />
        <button
          type="button"
          className="primary"
          disabled={!form.statement.trim()}
          onClick={async () => {
            if (await actions.addKnowledge(form)) setForm({ ...form, statement: "" });
          }}
        >
          Record
        </button>
      </div>
    </Section>
  );
}
