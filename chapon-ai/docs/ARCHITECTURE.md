# CHAPON AI — target architecture

CHAPON AI is the operating system of the CHAPON Institute for Human Longevity,
starting with the KŌMØ brand. The founder gives an objective. A CEO agent plans
the work, six specialist agents execute it under code-enforced governance, and
the founder releases anything consequential from a Command Center that runs on
iPad, iPhone and Windows. No Mac is involved anywhere.

Every statement below is tagged with its status:
**PROPOSED** (designed, not built) · **IMPLEMENTED** (code in this branch) ·
**TESTED** (automated tests or a recorded run prove it) · **DEPLOYED** (live on
cloud infrastructure). Nothing in CHAPON AI is DEPLOYED yet.

---

## 1. Principles

1. **Code controls the flow; models do the thinking.** The orchestrator is
   ordinary TypeScript. Models plan, write and review; they never decide
   what runs next, who may do what, or what becomes a fact.
2. **Human gates are structural.** Ten action types always stop for the
   founder. The rule depends on the task's declared action type, not on a
   model's judgement.
3. **Agent output is never a fact by default.** It enters the Knowledge Core as
   a hypothesis or a recommendation. Only the founder promotes it.
4. **Health data is isolated.** Personal health records stay in the clinical
   system (KOMO Pulse). CHAPON AI runs on its own database, and the little
   health-related knowledge it holds lives in a separate restricted schema that
   no agent ever reads.
5. **Fail closed.** Missing configuration turns features off; it never opens them.
6. **Cloud only.** Development runs in Claude Code cloud sessions (iPad or
   browser), hosting on Vercel, data on Supabase, source on GitHub.

## 2. System

```mermaid
flowchart LR
  F[Founder<br/>iPad · iPhone · Windows] -->|HTTPS + bearer token| CC[Command Center PWA<br/>Next.js on Vercel]
  CC --> API[API routes<br/>auth · validation · no-store]
  API --> O[Orchestrator<br/>plan → DAG → bounded run → gates]
  O --> G[Governance<br/>permissions · approval rules]
  O --> L[LLM provider<br/>Claude API · offline simulator]
  O --> S[(Store<br/>memory now · Supabase next)]
  O --> N[Notification outbox<br/>8 Slack channels]
  S -.-> DB[(CHAPON AI Supabase<br/>schema chapon + chapon_restricted)]
  N -.->|Phase 5| SL[Slack]
  O -.->|Phase 5| X[Microsoft Graph · Notion · Canva · n8n]
  KP[(KOMO Pulse<br/>clinical data)] -. never joined .- DB
```

| Component | Where | Status |
|---|---|---|
| Domain model (agents, tasks, missions, approvals, knowledge, audit) | `src/core/types.ts`, `agents.ts` | IMPLEMENTED, TESTED |
| Governance (permissions, approval rules, knowledge rules) | `src/core/governance.ts` | IMPLEMENTED, TESTED |
| Task graph validation (duplicates, unknown deps, cycles) | `src/core/graph.ts` | IMPLEMENTED, TESTED |
| Orchestrator | `src/core/orchestrator.ts` | IMPLEMENTED, TESTED |
| Claude provider (structured output, adaptive thinking, typed errors) | `src/llm/claude.ts` | IMPLEMENTED, TESTED with a mocked SDK; **not run against the live API** (no key) |
| Offline simulator | `src/llm/offline.ts` | IMPLEMENTED, TESTED |
| In-memory store | `src/store/memory.ts` | IMPLEMENTED, TESTED |
| Supabase schema with database-enforced rules | `supabase/migrations/20261203000000_chapon_ai_foundation.sql` | IMPLEMENTED, TESTED on throwaway PostgreSQL 16 (27 checks); **not applied** to any Supabase project |
| Supabase store adapter | `src/store/supabase.ts` | PROPOSED (next milestone) |
| API routes + fail-closed auth | `src/app/api/**`, `src/server/**` | IMPLEMENTED, TESTED |
| Command Center PWA, 8 modules | `src/app`, `src/components/**` | IMPLEMENTED, TESTED (browser run on iPad and iPhone viewports) |
| CI | `.github/workflows/chapon-ai-ci.yml` | IMPLEMENTED; runs on push of this branch |
| Slack, Microsoft Graph, Notion, Canva, n8n | — | PROPOSED (Phase 5) |

## 3. The agent organisation

| Agent | Role | Gated actions it may *request* | Writes knowledge in | Slack channel |
|---|---|---|---|---|
| CEO | Chief Executive / Chief of Staff: plans, delegates, reports | none | institution, operations | #executive-briefing |
| CMO | Marketing | external_communication | marketing | #marketing |
| CSO | Science | scientific_claim, health_data_operation | science | #science |
| CRO | Revenue | external_communication, pricing_change, financial_commitment, contract | commercial | #commercial |
| CPO | Product & technology | production_change | komo, technology | #product-tech |
| COO | Operations | external_communication | operations | #agent-activity |
| Challenger | Red team: reviews every multi-task or gated mission | none | none | #executive-briefing |

`payment`, `legal_commitment` and `irreversible_action` are granted to **no
agent**: such a task is blocked at planning time, whatever the plan says.
All instructions, responsibilities and deliverables are in `src/core/agents.ts`.

## 4. Mission lifecycle (IMPLEMENTED, TESTED)

1. **Instruction.** The founder writes an objective (at most 8,000 characters).
2. **Plan.** The CEO is called once and returns a typed plan (zod schema): tasks
   with owner, objective, priority, action type, expected deliverable,
   dependencies and deadline.
3. **Validation.** Code checks the plan: at most 8 tasks, no duplicate refs,
   no unknown or self dependency, no cycle (Kahn's algorithm). If the owner
   lacks permission for the action type, the task is created as `blocked` and
   says why. An invalid plan fails the mission; it is never silently repaired.
4. **Challenger.** Missions with two or more tasks, or any gated action, get a
   Challenger review task that depends on all others.
5. **Execution.** Each run executes at most 4 ready tasks, highest priority
   first, with the Challenger last. Each task gets only the knowledge its
   owner may read (never `health_restricted`, never `obsolete`) and the
   deliverables of its dependencies.
6. **Retry.** Transient errors (rate limit, overload, network, malformed output)
   are retried up to 3 attempts in total. Permanent errors (auth, refusal, bad
   request) fail at once. A failure blocks everything downstream.
7. **Gate.** A task whose action type needs approval produces its deliverable,
   then stops in `awaiting_approval`. An approval card goes to the founder and
   a notification to `#approvals`.
8. **Release.** On approval, the task completes, its proposed knowledge is
   stored as hypotheses or recommendations, and a `completed_action` is
   recorded. On rejection, the task and its dependants are blocked.
9. **Report.** When every task is terminal, the CEO writes the executive report
   from the recorded deliverables. If the call fails, a deterministic report is
   built from the records instead.

Every transition writes the task's execution log and an append-only audit event.

### Why there are no runaway agent loops

- Agents never call each other. Only the orchestrator dispatches, from a
  validated, finite DAG decided once at planning time.
- Follow-up ideas from agents are recorded for the founder, never turned into
  tasks automatically.
- Hard limits: 8 tasks per mission, 3 attempts per task, 4 steps per run call,
  40 run calls per browser drive.
- Dead-end statuses (completed, rejected, failed, blocked, cancelled) can never
  be left, in code and in the database.

## 5. Knowledge Core

| Status | Who creates it | Visible to agents |
|---|---|---|
| hypothesis, recommendation | agents (on release) or founder | yes, in their domains |
| verified_fact, validated_decision | founder only, directly or by promoting a hypothesis/recommendation | yes |
| completed_action | system, on every release | yes |
| obsolete | founder, from any status; final | no |

Sensitivity: `internal`, `confidential`, `health_restricted`. Restricted items
are excluded from every agent prompt and, in the database, stored in a separate
schema (`chapon_restricted`). Statements are immutable: a correction is a new
item, and the old one becomes obsolete.

The same rules are enforced by database triggers (TESTED: an agent-sourced
`verified_fact` insert is refused, a promotion from `completed_action` is
refused, a revived `obsolete` item is refused, and so on).

## 6. Data and isolation (PROPOSED for deployment, IMPLEMENTED as SQL)

- **A new Supabase project** dedicated to CHAPON AI, in the EU region. It is
  not a schema inside KOMO Pulse: the audit found health and commercial data
  already mixed there (AUDIT S2), and CHAPON AI must not add to it.
- Schema `chapon`: missions, tasks, approvals, knowledge_items, audit_events,
  notifications. Schema `chapon_restricted`: health-restricted knowledge only.
- Only the server writes, with the `service_role` key held in Vercel
  environment variables. `anon` and `authenticated` have no privilege on either
  schema, and RLS is enabled with no policy (double denial, TESTED).
- The audit log is append-only even for `service_role` (TESTED). Missions,
  tasks, approvals and knowledge are never deleted (TESTED).
- The commercial data in KOMO Pulse (`command_crm_*`,
  `komo_commercial_contacts`) is migrated into CHAPON AI by a reviewed, one-way
  export. CHAPON AI never reads it in place. This needs a founder decision.

## 7. Security

| Control | Status |
|---|---|
| Access modes: `disabled` (default in production builds), `dev` (refused when `VERCEL_ENV=production`), `token` (bearer token of at least 32 characters, SHA-256 + constant-time comparison) | IMPLEMENTED, TESTED |
| Token kept in `sessionStorage` only, typed once per browser session | IMPLEMENTED |
| Secrets only in Vercel environment variables (Sensitive); none in code, prompts, logs or client bundles | IMPLEMENTED (no secret exists yet) |
| Model output rendered as plain text (no HTML injection) | IMPLEMENTED |
| `X-Robots-Tag: noindex`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, API `Cache-Control: no-store` | IMPLEMENTED, TESTED (curl) |
| Input validation on every route (zod), generic 500 messages | IMPLEMENTED, TESTED |
| Single-founder model; named users and SSO (Microsoft Entra ID through Graph) | PROPOSED (Phase 5) |

## 8. Hosting (PROPOSED)

- New Vercel project `chapon-ai` on the existing team, connected to this
  repository with **root directory `chapon-ai`**, framework Next.js, Node 22+.
  The existing `komo-longevity` project is untouched: its build never reads
  `chapon-ai/`. TESTED: Vercel's automatic preview build of the existing site
  from this branch (commit `0fd8ba1`) finished READY.
- Preview deployments first, on the Vercel URL behind Vercel SSO plus the
  token. A custom domain (for example `os.chaponinstitute.com`) later, after
  the founder's go.
- Long missions: today the browser drives a mission one step per request, so
  no request runs long (`maxDuration` 300 s as a ceiling). With durable
  storage (next milestone), a scheduled runner (Vercel Cron or Supabase
  `pg_cron` → `/api/missions/:id/run`) continues missions when no browser is
  open.

## 9. Phases

| Phase | Content | State |
|---|---|---|
| 1. Audit | Infrastructure, security, reuse, gaps | **Done**: `docs/AUDIT_2026-12-03.md` |
| 2. Foundation | Repo structure, domain, governance, auth, CI, database schema | **IMPLEMENTED, TESTED** except the Supabase adapter |
| 3. Central Brain | Orchestrator, agents, Knowledge Core, approvals | **IMPLEMENTED, TESTED** on the simulator; live Claude run pending the key |
| 4. Command Center | 8 modules, PWA, iPad-first | **IMPLEMENTED, TESTED** in a local browser; not deployed |
| 5. Integrations | Slack (outbox already in place), Microsoft Graph, Notion, Canva, n8n | PROPOSED |
| 6. Revenue Engine | Target segments, pipeline, outreach drafts → gated sends, CRM migration | PROPOSED; agents and gates exist |
| 7. Advanced autonomy | Scheduled missions, monitoring, budgets per agent, evaluation sets | PROPOSED |

## 10. First safe milestone (this branch)

A Command Center that can be run today, by anyone with the repo, with no
secret and no production access:

- instruction → CEO plan → agents → approval gate → Challenger → executive
  report, end to end, on the offline simulator, clearly labelled as simulated;
- the same code path switches to Claude when a key is configured;
- the production database schema, with the institutional rules enforced in
  SQL, ready to apply to a new project.

### Next milestone

1. Founder creates the CHAPON AI Supabase project and the Vercel project, and
   adds `ANTHROPIC_API_KEY`, `CHAPON_AUTH_MODE=token`, `CHAPON_API_TOKEN` and the
   Supabase server credentials as Sensitive variables (Preview scope).
2. Apply the migration to the new project (`supabase db push` from a cloud
   session, or the SQL editor).
3. Implement `SupabaseStore` against the `Store` interface. The existing
   orchestrator and API tests then run against both stores.
4. First live mission on a Vercel preview, with token usage visible in
   Governance.
5. Slack transport for the outbox (bot token, 8 channels).
