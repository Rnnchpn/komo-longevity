import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// KŌMØ Command · supervision de KŌMØ Mesure.
// Lecture seule. Renvoie uniquement des comptes agrégés : comptes créés depuis Mesure, installations actives,
// entonnoir par test (ouvert → commencé → terminé → retenu), interruptions, appareils, activité par jour.
// Ne renvoie jamais un e-mail, un identifiant, un résultat de santé (ils ne sont d'ailleurs pas collectés).
// Même authentification que command-state : Basic, comparée à command_users (sha256(username:password)).
// Déploiement : verify_jwt = false (l'authentification est faite ici).

async function sha256Hex(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function adminHeaders() {
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  return { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
}

const baseUrl = () => Deno.env.get("SUPABASE_URL")!;

async function authenticate(req: Request) {
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Basic ")) return null;
  try {
    const decoded = atob(auth.slice(6));
    const i = decoded.indexOf(":");
    if (i < 0) return null;
    const username = decoded.slice(0, i).trim().toLowerCase();
    const password = decoded.slice(i + 1);
    const hash = await sha256Hex(username + ":" + password);
    const q = baseUrl() + "/rest/v1/command_users?username=eq." + encodeURIComponent(username) + "&active=is.true&select=username,password_hash,display_name,role";
    const res = await fetch(q, { headers: adminHeaders() });
    if (!res.ok) return null;
    const rows = await res.json();
    const user = rows[0];
    if (!user || user.password_hash !== hash) return null;
    return user;
  } catch {
    return null;
  }
}

const DAY = 864e5;
const dayKey = (iso: string) => iso.slice(0, 10);

function lastDays(n: number, now: number) {
  return Array.from({ length: n }, (_, i) => new Date(now - (n - 1 - i) * DAY).toISOString().slice(0, 10));
}

type AuthUser = { created_at?: string; email_confirmed_at?: string | null; last_sign_in_at?: string | null; user_metadata?: Record<string, unknown> };

// Comptes créés depuis Mesure (métadonnée source = komo-mesure posée à l'inscription). Aucun e-mail ne sort d'ici.
async function mesureAccounts(days: number, now: number) {
  const users: AuthUser[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const res = await fetch(`${baseUrl()}/auth/v1/admin/users?page=${page}&per_page=1000`, { headers: adminHeaders() });
    if (!res.ok) throw new Error("auth_read_failed");
    const body = await res.json();
    const batch: AuthUser[] = body.users || [];
    users.push(...batch);
    if (batch.length < 1000) break;
  }
  const mine = users.filter((u) => u.user_metadata?.source === "komo-mesure");
  const since = now - days * DAY;
  const byDay: Record<string, number> = {};
  for (const u of mine) if (u.created_at && Date.parse(u.created_at) >= since) byDay[dayKey(u.created_at)] = (byDay[dayKey(u.created_at)] || 0) + 1;
  return {
    total: mine.length,
    confirmed: mine.filter((u) => u.email_confirmed_at).length,
    created: mine.filter((u) => u.created_at && Date.parse(u.created_at) >= since).length,
    signed_in: mine.filter((u) => u.last_sign_in_at && Date.parse(u.last_sign_in_at) >= since).length,
    by_day: lastDays(days, now).map((date) => ({ date, n: byDay[date] || 0 })),
  };
}

type Event = { event_name: string; anonymous_id: string; metadata: Record<string, unknown> | null; entity_id: string | null; created_at: string };

async function mesureEvents(days: number, now: number) {
  const since = new Date(now - days * DAY).toISOString();
  const rows: Event[] = [];
  const pageSize = 1000;
  let truncated = false;
  for (let page = 0; page < 50; page += 1) {
    const url = `${baseUrl()}/rest/v1/komo_product_analytics?surface=eq.mesure&created_at=gte.${encodeURIComponent(since)}`
      + "&select=event_name,anonymous_id,metadata,entity_id,created_at&order=created_at.asc";
    const res = await fetch(url, { headers: { ...adminHeaders(), Range: `${page * pageSize}-${page * pageSize + pageSize - 1}`, "Range-Unit": "items" } });
    if (!res.ok) throw new Error("analytics_read_failed");
    const batch: Event[] = await res.json();
    rows.push(...batch);
    if (batch.length < pageSize) break;
    if (page === 49) truncated = true;
  }
  return { rows, truncated };
}

export function summarize(rows: Event[], days: number, now: number) {
  const installs = new Set<string>();
  const active7 = new Set<string>();
  const devices: Record<string, Set<string>> = {};
  const standalone = new Set<string>();
  const tests: Record<string, { viewed: number; started: number; completed: number; valid: number; aborted: number; errors: number; installs: Set<string> }> = {};
  const perDay: Record<string, { completed: number; installs: Set<string> }> = {};
  let opens = 0;
  let signIns = 0;
  let signUps = 0;
  for (const e of rows) {
    const m = e.metadata || {};
    const t = Date.parse(e.created_at);
    installs.add(e.anonymous_id);
    if (now - t < 7 * DAY) active7.add(e.anonymous_id);
    const kind = typeof m.device === "string" ? m.device : "inconnu";
    (devices[kind] ||= new Set()).add(e.anonymous_id);
    const d = (perDay[dayKey(e.created_at)] ||= { completed: 0, installs: new Set() });
    d.installs.add(e.anonymous_id);
    if (e.event_name === "mesure_opened") { opens += 1; if (m.standalone === true) standalone.add(e.anonymous_id); }
    if (e.event_name === "account_signed_in") signIns += 1;
    if (e.event_name === "account_signed_up") signUps += 1;
    const id = e.entity_id || (typeof m.module === "string" ? m.module : null);
    if (!id || !e.event_name.startsWith("test_")) continue;
    const s = (tests[id] ||= { viewed: 0, started: 0, completed: 0, valid: 0, aborted: 0, errors: 0, installs: new Set() });
    s.installs.add(e.anonymous_id);
    if (e.event_name === "test_viewed") s.viewed += 1;
    if (e.event_name === "test_started") s.started += 1;
    if (e.event_name === "test_completed") { s.completed += 1; if (m.valid === true) s.valid += 1; d.completed += 1; }
    if (e.event_name === "test_aborted") { s.aborted += 1; if (m.kind === "error" || m.kind === "nonconform") s.errors += 1; }
  }
  return {
    installs: { active_period: installs.size, active_7d: active7.size, standalone: standalone.size },
    opens,
    account_events: { signed_in: signIns, signed_up: signUps },
    devices: Object.entries(devices).map(([kind, set]) => ({ kind, installs: set.size })).sort((a, b) => b.installs - a.installs),
    tests: Object.entries(tests).map(([module, s]) => ({ module, viewed: s.viewed, started: s.started, completed: s.completed, valid: s.valid, aborted: s.aborted, errors: s.errors, installs: s.installs.size }))
      .sort((a, b) => b.completed - a.completed),
    by_day: lastDays(days, now).map((date) => ({ date, completed: perDay[date]?.completed || 0, installs: perDay[date]?.installs.size || 0 })),
  };
}

Deno.serve(async (req: Request) => {
  const user = await authenticate(req);
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (req.method !== "GET") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  try {
    const days = Math.min(90, Math.max(7, Number(new URL(req.url).searchParams.get("days")) || 30));
    const now = Date.now();
    const [accounts, events] = await Promise.all([mesureAccounts(days, now), mesureEvents(days, now)]);
    return Response.json({
      generated_at: new Date(now).toISOString(),
      days,
      accounts,
      usage: summarize(events.rows, days, now),
      events_read: events.rows.length,
      truncated: events.truncated,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
});
