"use client";

import { Chip, Empty, Section, time } from "../ui";
import type { ModuleProps } from "./types";

const INTEGRATIONS = [
  { name: "Claude API", phase: "Phase 3", key: "provider" },
  { name: "Supabase (CHAPON AI project)", phase: "Phase 2 → next milestone", key: "storage" },
  { name: "Slack — CHAPON AI workspace", phase: "Phase 5", key: null },
  { name: "Microsoft 365 (Graph)", phase: "Phase 5", key: null },
  { name: "Notion", phase: "Phase 5", key: null },
  { name: "n8n Cloud", phase: "Phase 5", key: null },
  { name: "Scheduled jobs", phase: "Phase 7", key: null },
] as const;

export function Automation({ snap }: ModuleProps) {
  const errors = snap.tasks
    .flatMap((t) => t.log.filter((l) => l.event === "failed" || l.event === "attempt_failed").map((l) => ({ ...l, task: t })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 20);

  const status = (key: (typeof INTEGRATIONS)[number]["key"]) => {
    if (key === "provider") return snap.system.providerLive ? <Chip value="completed" label="connected" /> : <Chip value="awaiting_approval" label="offline simulator" />;
    if (key === "storage") return snap.system.storageDurable ? <Chip value="completed" label="connected" /> : <Chip value="awaiting_approval" label="in-memory" />;
    return <Chip value="pending" label="not connected" />;
  };

  return (
    <div className="stack">
      <Section title="Integrations">
        <ul className="list plain">
          {INTEGRATIONS.map((i) => (
            <li key={i.name} className="row between">
              <span>
                {i.name} <span className="muted">· {i.phase}</span>
              </span>
              {status(i.key)}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Slack outbox">
        <p className="muted">
          Notifications the agents would post. They stay here until the Slack workspace is connected; internal reasoning is never posted.
        </p>
        {snap.notifications.length ? (
          <ul className="list plain">
            {snap.notifications.map((n) => (
              <li key={n.id}>
                <span className="tag">{n.channel}</span> {n.text} <span className="muted">· {time(n.at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No notification yet.</Empty>
        )}
      </Section>
      <Section title="Execution errors">
        {errors.length ? (
          <ul className="list plain">
            {errors.map((e, i) => (
              <li key={i}>
                <Chip value={e.event === "failed" ? "failed" : "blocked"} label={e.event.replaceAll("_", " ")} /> {e.task.ref} {e.task.title}:{" "}
                {e.message} <span className="muted">· {time(e.at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No execution error.</Empty>
        )}
      </Section>
    </div>
  );
}
