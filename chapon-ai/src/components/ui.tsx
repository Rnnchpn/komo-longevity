"use client";

import type { ReactNode } from "react";

const TONE: Record<string, string> = {
  completed: "ok",
  approved: "ok",
  verified_fact: "ok",
  validated_decision: "ok",
  in_progress: "info",
  running: "info",
  ready: "info",
  planning: "info",
  pending: "muted",
  hypothesis: "muted",
  recommendation: "muted",
  completed_action: "muted",
  awaiting_approval: "warn",
  blocked: "warn",
  failed: "bad",
  rejected: "bad",
  cancelled: "muted",
  obsolete: "muted",
};

export function Chip({ value, label }: { value: string; label?: string }) {
  return <span className={`chip chip-${TONE[value] ?? "muted"}`}>{label ?? value.replaceAll("_", " ")}</span>;
}

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <header className="section-head">
        <h2>{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {hint ? <span className="stat-hint">{hint}</span> : null}
    </div>
  );
}

/** Deliverables are shown as plain text (no HTML rendering of model output). */
export function Deliverable({ text }: { text: string }) {
  return <pre className="deliverable">{text}</pre>;
}

export function time(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
