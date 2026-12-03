"use client";

import { Chip, Section, time } from "../ui";
import type { ModuleProps } from "./types";

export function Governance({ snap }: ModuleProps) {
  const { system } = snap;
  const actions = [...new Set(snap.agents.flatMap((a) => a.allowedActions.map((x) => x.action)))];
  return (
    <div className="stack">
      <Section title="Configuration">
        <ul className="list plain">
          <li className="row between">
            <span>Reasoning engine</span>
            <span>
              {system.provider} {system.providerLive ? <Chip value="completed" label="live" /> : <Chip value="awaiting_approval" label="simulated" />}
            </span>
          </li>
          <li className="row between">
            <span>Storage</span>
            <span>
              {system.storage} {system.storageDurable ? <Chip value="completed" label="durable" /> : <Chip value="awaiting_approval" label="not durable" />}
            </span>
          </li>
          <li className="row between">
            <span>Access control</span>
            <Chip value={system.authMode === "token" ? "completed" : "awaiting_approval"} label={system.authMode} />
          </li>
          <li className="row between">
            <span>Limits</span>
            <span className="muted">
              {system.limits.maxTasksPerMission} tasks / mission · {system.limits.maxAttempts} attempts / task ·{" "}
              {system.limits.maxStepsPerRun} steps / run
            </span>
          </li>
        </ul>
      </Section>

      <Section title="Permission matrix">
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>Action</th>
                {snap.agents.map((a) => (
                  <th key={a.id}>{a.code}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {actions.map((action) => {
                const gated = system.gatedActions.includes(action);
                return (
                  <tr key={action}>
                    <td>
                      {action.replaceAll("_", " ")}
                      {gated ? " ◆" : ""}
                    </td>
                    {snap.agents.map((a) => (
                      <td key={a.id} className="center">
                        {a.allowedActions.some((x) => x.action === action) ? (gated ? "◆" : "●") : ""}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="muted small-print">● autonomous · ◆ allowed, released only after founder approval.</p>
      </Section>

      <Section title="Audit log">
        <ul className="list plain log">
          {snap.audit.map((e) => (
            <li key={e.id}>
              <span className="muted">{time(e.at)}</span> <strong>{e.action}</strong> <span className="muted">by {e.actor}</span> — {e.detail}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
