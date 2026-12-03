"use client";

import { useState } from "react";
import type { Mission, Task } from "@/core/types";
import { Chip, Deliverable, Empty, Section, time } from "../ui";
import type { ModuleProps } from "./types";

const EXAMPLES = [
  "Identify 10 Riviera hotels and resorts that fit KŌMØ Motion, score them, and draft a first outreach email.",
  "Review the evidence on gait speed and chair-rise tests as markers of functional ageing.",
  "Prepare a one-page spec for the KŌMØ Motion Case QA checklist.",
];

export function Command({ snap, actions, selectedId }: ModuleProps & { selectedId: string | null }) {
  const [text, setText] = useState("");
  const selected = snap.missions.find((m) => m.id === selectedId) ?? snap.missions[0] ?? null;

  async function send() {
    if (await actions.submit(text)) setText("");
  }

  return (
    <div className="stack">
      <Section title="Instruct the organisation">
        <div className="composer">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Give the CEO an objective. It plans the work, assigns the agents and reports back."
            rows={4}
            maxLength={8000}
          />
          <div className="composer-row">
            <div className="examples">
              {EXAMPLES.map((example) => (
                <button key={example} type="button" className="ghost small" onClick={() => setText(example)}>
                  {example.split(",")[0]}…
                </button>
              ))}
            </div>
            <button type="button" className="primary" disabled={!text.trim() || actions.busy} onClick={send}>
              {actions.busy ? "Planning…" : "Send to CEO"}
            </button>
          </div>
        </div>
      </Section>

      <div className="split">
        <Section title="Missions">
          {snap.missions.length ? (
            <ul className="list">
              {snap.missions.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    className={`list-item ${selected?.id === m.id ? "active" : ""}`}
                    onClick={() => actions.openMission(m.id)}
                  >
                    <span className="list-title">{m.objective}</span>
                    <span className="list-meta">
                      <Chip value={m.status} /> {time(m.createdAt)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No mission yet. Write an instruction above.</Empty>
          )}
        </Section>
        {selected ? <MissionDetail mission={selected} snap={snap} actions={actions} /> : null}
      </div>
    </div>
  );
}

function MissionDetail({ mission, snap, actions }: ModuleProps & { mission: Mission }) {
  const tasks = snap.tasks.filter((t) => t.missionId === mission.id).sort((a, b) => a.position - b.position);
  const [open, setOpen] = useState<string | null>(null);
  const driving = actions.driving.has(mission.id);
  const active = mission.status === "in_progress" || mission.status === "awaiting_approval" || mission.status === "planning";

  return (
    <Section
      title="Mission"
      aside={
        <div className="row">
          {mission.status === "in_progress" ? (
            <button type="button" className="primary small" disabled={driving} onClick={() => actions.drive(mission.id)}>
              {driving ? "Running…" : "Run"}
            </button>
          ) : null}
          {active ? (
            <button type="button" className="ghost small" onClick={() => actions.cancel(mission.id)}>
              Cancel
            </button>
          ) : null}
        </div>
      }
    >
      <div className="mission-head">
        <p className="mission-objective">{mission.objective}</p>
        <p className="muted">
          <Chip value={mission.status} /> · {mission.provider} · created {time(mission.createdAt)}
        </p>
        {mission.planSummary ? <p>{mission.planSummary}</p> : null}
      </div>

      <ol className="tasks">
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} tasks={tasks} open={open === t.id} onToggle={() => setOpen(open === t.id ? null : t.id)} />
        ))}
      </ol>

      {mission.report ? (
        <div className="report">
          <h3>Executive report</h3>
          <Deliverable text={mission.report} />
        </div>
      ) : null}
    </Section>
  );
}

function TaskRow({ task, tasks, open, onToggle }: { task: Task; tasks: Task[]; open: boolean; onToggle: () => void }) {
  const deps = task.dependencies.map((id) => tasks.find((t) => t.id === id)?.ref ?? "?");
  return (
    <li className="task">
      <button type="button" className="task-row" onClick={onToggle} aria-expanded={open}>
        <span className="task-ref">{task.ref}</span>
        <span className="task-title">
          {task.title}
          <span className="task-sub">
            {task.owner.toUpperCase()} · {task.actionType.replaceAll("_", " ")} · {task.priority}
            {deps.length ? ` · after ${deps.join(", ")}` : ""}
          </span>
        </span>
        <Chip value={task.status} />
      </button>
      {open ? (
        <div className="task-body">
          <p>
            <strong>Objective.</strong> {task.objective}
          </p>
          <p>
            <strong>Expected deliverable.</strong> {task.expectedDeliverable}
            {task.deadline ? ` · due ${task.deadline}` : ""}
          </p>
          {task.blockedReason ? <p className="warn-text">{task.blockedReason}</p> : null}
          {task.summary ? (
            <p>
              <strong>Summary.</strong> {task.summary} {task.confidence ? <Chip value="pending" label={`confidence ${task.confidence}`} /> : null}
            </p>
          ) : null}
          {task.deliverable ? <Deliverable text={task.deliverable} /> : null}
          {task.followUps.length ? (
            <>
              <strong>Suggested follow-ups (not scheduled)</strong>
              <ul>
                {task.followUps.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </>
          ) : null}
          <details>
            <summary>Execution log ({task.log.length})</summary>
            <ul className="log">
              {task.log.map((entry, i) => (
                <li key={i}>
                  <span className="muted">{time(entry.at)}</span> <strong>{entry.event}</strong> {entry.message}
                  {entry.usage ? ` (${entry.usage.inputTokens} in / ${entry.usage.outputTokens} out tokens)` : ""}
                </li>
              ))}
            </ul>
          </details>
        </div>
      ) : null}
    </li>
  );
}
