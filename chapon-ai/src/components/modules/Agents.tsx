"use client";

import { Chip, Section } from "../ui";
import type { ModuleProps } from "./types";

export function Agents({ snap }: ModuleProps) {
  return (
    <Section title="Agent control">
      <div className="grid cards">
        {snap.agents.map((agent) => {
          const tasks = snap.tasks.filter((t) => t.owner === agent.id);
          const count = (s: string) => tasks.filter((t) => t.status === s).length;
          const current = tasks.find((t) => t.status === "running");
          return (
            <article key={agent.id} className="card">
              <header className="card-head">
                <span className="badge">{agent.code}</span>
                <div>
                  <h3>{agent.name}</h3>
                  <p className="muted">{agent.mission}</p>
                </div>
              </header>
              <div className="row wrap">
                <Chip value="running" label={`${count("running")} running`} />
                <Chip value="ready" label={`${count("ready") + count("pending")} queued`} />
                <Chip value="awaiting_approval" label={`${count("awaiting_approval")} awaiting approval`} />
                <Chip value="completed" label={`${count("completed")} done`} />
                {count("failed") ? <Chip value="failed" label={`${count("failed")} failed`} /> : null}
              </div>
              {current ? <p className="muted">Now: {current.title}</p> : null}
              <details>
                <summary>Responsibilities, deliverables and permissions</summary>
                <p>
                  <strong>Responsibilities.</strong> {agent.responsibilities.join(" · ")}
                </p>
                <p>
                  <strong>Deliverables.</strong> {agent.deliverables.join(" · ")}
                </p>
                <p>
                  <strong>Permitted actions.</strong>{" "}
                  {agent.allowedActions.map((a) => (
                    <span key={a.action} className={`tag ${a.gated ? "tag-gated" : ""}`} title={a.gated ? "Needs founder approval" : "Autonomous"}>
                      {a.action.replaceAll("_", " ")}
                      {a.gated ? " ◆" : ""}
                    </span>
                  ))}
                </p>
                <p>
                  <strong>Knowledge.</strong> reads {agent.knowledgeRead.join(", ")}; writes {agent.knowledgeWrite.join(", ") || "nothing"}.
                </p>
                <p>
                  <strong>Slack.</strong> {agent.slackChannel}
                </p>
              </details>
            </article>
          );
        })}
      </div>
      <p className="muted small-print">◆ released only after founder approval.</p>
    </Section>
  );
}
