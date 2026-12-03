"use client";

import { Chip, Empty, Section, time } from "../ui";
import type { ModuleProps } from "./types";

export function Projects({ snap, actions }: ModuleProps) {
  if (!snap.missions.length) {
    return (
      <Section title="Projects">
        <Empty>Projects appear here once the CEO has planned a mission.</Empty>
      </Section>
    );
  }
  return (
    <Section title="Projects">
      <div className="stack">
        {snap.missions.map((m) => {
          const tasks = snap.tasks.filter((t) => t.missionId === m.id).sort((a, b) => a.position - b.position);
          const done = tasks.filter((t) => t.status === "completed").length;
          const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
          return (
            <article key={m.id} className="card">
              <button type="button" className="card-link" onClick={() => actions.openMission(m.id)}>
                <div className="row between">
                  <h3>{m.objective}</h3>
                  <Chip value={m.status} />
                </div>
                <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${pct}%` }} />
                </div>
                <p className="muted">
                  {done}/{tasks.length} tasks completed · priority {m.priority} · {time(m.createdAt)}
                </p>
              </button>
              <ol className="milestones">
                {tasks.map((t) => {
                  const deps = t.dependencies.map((id) => tasks.find((x) => x.id === id)?.ref).filter(Boolean);
                  return (
                    <li key={t.id}>
                      <Chip value={t.status} label={t.ref} /> {t.title} <span className="muted">— {t.owner.toUpperCase()}</span>
                      {deps.length ? <span className="muted"> · depends on {deps.join(", ")}</span> : null}
                    </li>
                  );
                })}
              </ol>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
