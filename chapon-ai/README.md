# CHAPON AI

The autonomous operating system of the CHAPON Institute for Human Longevity,
starting with KŌMØ: a CEO agent, six specialist agents, a code-controlled
orchestrator, founder approval gates, a Knowledge Core and an iPad-first
Command Center.

- **Architecture, phases and status**: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **Infrastructure audit (3 Dec 2026)**: [`docs/AUDIT_2026-12-03.md`](docs/AUDIT_2026-12-03.md)

This folder is a self-contained Next.js app. It shares nothing with the
static KŌMØ site at the repository root, and the root build never reads it.

## What works today

Run it with no key: the app uses its **offline simulator**, and every screen
says so. Give the CEO an instruction such as *"Prospect 5 Monaco hotels and
send them an outreach email about KŌMØ Motion"*:

1. The CEO plans the tasks and assigns the agents.
2. The agents produce their deliverables.
3. The outreach email stops at **Approvals**.
4. After you approve it, the Challenger reviews the work and the CEO writes the
   executive report.

With `ANTHROPIC_API_KEY` set, the same flow runs on Claude (`claude-opus-5-5`).

Storage is **in memory** until the Supabase adapter lands: data is lost on
restart. The banner says so.

## Run it without a Mac

Everything runs in the cloud. From an iPad, iPhone or Windows browser:

1. Open a Claude Code cloud session on this repository (claude.ai/code).
2. Ask it to run the Command Center, or run:
   ```bash
   cd chapon-ai
   npm ci
   npm run dev          # http://localhost:3000, dev access, offline simulator
   ```
3. To use it from the iPad itself, deploy a Vercel **preview** (below) and open
   its URL. In Safari, choose *Share → Add to Home Screen* to install it as an
   app.

## Checks

```bash
npm run typecheck
npm run lint
npm test             # 41 tests: orchestrator, governance, Claude provider (mocked), auth, API
npm run build
npm run check        # all four

# Database rules, on a THROWAWAY Postgres only (refuses Supabase hosts):
CHAPON_TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres scripts/test-db.sh
```

CI (`.github/workflows/chapon-ai-ci.yml`) runs all of this on every push that
touches `chapon-ai/`, with no secret.

## Configuration

Variable names are in [`.env.example`](.env.example). Set the values in Vercel,
never in code or in a chat message.

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API key. Without it: offline simulator. |
| `CHAPON_LLM` | `offline` forces the simulator; `claude` forces Claude. |
| `CHAPON_MODEL` | Default `claude-opus-5-5`. |
| `CHAPON_PLANNING_EFFORT` / `CHAPON_EXECUTION_EFFORT` | `low`…`max`. Defaults: `high` / `medium`. |
| `CHAPON_AUTH_MODE` | `disabled` (default in production builds), `dev` (refused on Vercel production), `token`. |
| `CHAPON_API_TOKEN` | 32+ random characters; the founder types it once per browser session. |

## Deploying a preview (founder action)

Nothing has been deployed. When you decide to:

1. Vercel → *Add New Project* → import `rnnchpn/komo-longevity` → set **Root
   Directory** to `chapon-ai`. Next.js is detected. Do **not** change the
   existing `komo-longevity` project.
2. *Settings → Environment Variables*, scope **Preview**, each marked
   **Sensitive**: `CHAPON_AUTH_MODE=token`, `CHAPON_API_TOKEN` (generate it with
   `openssl rand -base64 48` in a cloud session's terminal and copy it straight
   into Vercel), and optionally `ANTHROPIC_API_KEY` from the Claude Console.
3. Push to a branch: Vercel builds a preview URL behind Vercel SSO. Open it and
   enter the token.

## Layout

```
src/core/        domain types, agents, governance, task graph, orchestrator
src/llm/         Claude provider, offline simulator, prompts, output schemas
src/store/       Store interface, in-memory adapter (Supabase adapter next)
src/server/      auth, runtime wiring, HTTP helpers, state snapshot
src/app/         Next.js app: API routes, PWA manifest, layout
src/components/  Command Center UI and its 8 modules
supabase/        migration for a NEW CHAPON AI project + behaviour tests
tests/           Vitest suites
docs/            audit and architecture
```
