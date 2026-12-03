"use client";

import { Section, Stat } from "../ui";
import type { ModuleProps } from "./types";

const fmt = new Intl.NumberFormat();

/**
 * Business intelligence shows only numbers CHAPON AI actually has. Revenue,
 * leads and subscriptions need a connected source (Phase 6, Revenue Engine).
 */
export function Intelligence({ snap }: ModuleProps) {
  const tasks = snap.tasks;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const pending = snap.approvals.filter((a) => a.status === "pending").length;
  const decided = snap.approvals.filter((a) => a.decidedAt);
  const avgDecisionMin = decided.length
    ? Math.round(
        decided.reduce((s, a) => s + (Date.parse(a.decidedAt as string) - Date.parse(a.createdAt)), 0) / decided.length / 60000,
      )
    : null;
  const { inputTokens, outputTokens } = snap.system.usage;

  return (
    <div className="stack">
      <Section title="Organisation performance">
        <div className="grid stats">
          <Stat label="Missions" value={snap.missions.length} />
          <Stat label="Tasks completed" value={`${completed}/${tasks.length}`} />
          <Stat label="Pending approvals" value={pending} />
          <Stat label="Avg. approval time" value={avgDecisionMin == null ? "—" : `${avgDecisionMin} min`} />
          <Stat label="Model tokens (in / out)" value={`${fmt.format(inputTokens)} / ${fmt.format(outputTokens)}`} hint={snap.system.provider} />
          <Stat label="Knowledge items" value={snap.knowledge.filter((k) => k.status !== "obsolete").length} />
        </div>
      </Section>
      <Section title="Revenue, leads, customers, subscriptions">
        <p>
          No commercial data source is connected yet, so no figure is shown here. The KŌMØ Revenue Engine (Phase 6) will
          connect the CRM, the pipeline and subscriptions.
        </p>
        <p className="muted">
          Found during the audit: the KOMO Pulse Supabase project already contains a small CRM used by KOMO Command
          (<code>command_crm_entities</code>, <code>command_crm_actions</code>, <code>command_crm_notes</code>). It sits in the same
          database as patient health data, so CHAPON AI does not read it directly; migrating it is a founder decision.
        </p>
      </Section>
    </div>
  );
}
