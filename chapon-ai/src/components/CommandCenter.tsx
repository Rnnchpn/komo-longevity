"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Snapshot } from "@/server/snapshot";
import { api, ApiError, tokenStore, type Health } from "./api";
import { Agents } from "./modules/Agents";
import { Approvals } from "./modules/Approvals";
import { Automation } from "./modules/Automation";
import { Command } from "./modules/Command";
import { Governance } from "./modules/Governance";
import { Intelligence } from "./modules/Intelligence";
import { Knowledge } from "./modules/Knowledge";
import { Projects } from "./modules/Projects";
import type { Actions } from "./modules/types";

const MODULES = [
  { id: "command", label: "AI Command", icon: "◎" },
  { id: "agents", label: "Agents", icon: "◇" },
  { id: "projects", label: "Projects", icon: "▤" },
  { id: "approvals", label: "Approvals", icon: "✓" },
  { id: "intelligence", label: "Intelligence", icon: "↗" },
  { id: "knowledge", label: "Knowledge", icon: "❖" },
  { id: "automation", label: "Automation", icon: "↻" },
  { id: "governance", label: "Governance", icon: "⚖" },
] as const;
type ModuleId = (typeof MODULES)[number]["id"];

const isModule = (value: string): value is ModuleId => MODULES.some((m) => m.id === value);
const MAX_RUN_STEPS = 40;

export function CommandCenter() {
  const [health, setHealth] = useState<Health | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [needsToken, setNeedsToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ModuleId>("command");
  const [missionId, setMissionId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [driving, setDriving] = useState<ReadonlySet<string>>(new Set());
  const drivingRef = useRef(new Set<string>());

  const refresh = useCallback(async () => {
    try {
      setSnap(await api.state());
      setNeedsToken(false);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        tokenStore.clear();
        setNeedsToken(true);
      } else setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  // Boot: read the access mode, then the state. Hash navigation keeps the iPad back gesture useful.
  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    let cancelled = false;
    (async () => {
      if (isModule(fromHash)) setView(fromHash);
      try {
        const h = await api.health();
        if (cancelled) return;
        setHealth(h);
        if (h.authMode === "token" && !tokenStore.get()) setNeedsToken(true);
        else await refresh();
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (isModule(id)) {
        setView(id);
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", onHash);
    };
  }, [refresh]);

  // Poll faster while work is in flight.
  const active = snap?.missions.some((m) => m.status === "in_progress" || m.status === "planning") ?? false;
  useEffect(() => {
    if (!snap) return;
    const id = window.setInterval(refresh, active || driving.size ? 4000 : 20000);
    return () => window.clearInterval(id);
  }, [snap, active, driving.size, refresh]);

  const go = (id: ModuleId) => {
    setView(id);
    window.history.replaceState(null, "", `#${id}`);
    window.scrollTo(0, 0);
  };

  const drive = useCallback(
    async (id: string) => {
      if (drivingRef.current.has(id)) return;
      drivingRef.current.add(id);
      setDriving(new Set(drivingRef.current));
      try {
        for (let i = 0; i < MAX_RUN_STEPS; i++) {
          const { mission } = await api.run(id, 1);
          await refresh();
          if (mission.status !== "in_progress") break;
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        drivingRef.current.delete(id);
        setDriving(new Set(drivingRef.current));
      }
    },
    [refresh],
  );

  const guard = useCallback(
    async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
      setError(null);
      try {
        return await fn();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return undefined;
      } finally {
        await refresh();
      }
    },
    [refresh],
  );

  const actions: Actions = useMemo(
    () => ({
      busy,
      driving,
      async submit(instruction) {
        setBusy(true);
        const result = await guard(() => api.submit(instruction));
        setBusy(false);
        if (!result) return false;
        setMissionId(result.mission.id);
        if (result.mission.status === "in_progress") void drive(result.mission.id);
        return true;
      },
      drive: (id) => void drive(id),
      async cancel(id) {
        await guard(() => api.cancel(id));
      },
      async decide(approvalId, decision, note) {
        const missionOf = snap?.approvals.find((a) => a.id === approvalId)?.missionId;
        const ok = await guard(() => api.decide(approvalId, decision, note));
        if (ok && missionOf) void drive(missionOf);
      },
      async addKnowledge(input) {
        return (await guard(() => api.addKnowledge(input))) !== undefined;
      },
      async setKnowledgeStatus(id, status) {
        await guard(() => api.setKnowledgeStatus(id, status));
      },
      openMission(id) {
        setMissionId(id);
        go("command");
      },
    }),
    [busy, driving, drive, guard, snap],
  );

  if (needsToken) return <TokenGate onSubmit={(t) => (tokenStore.set(t), void refresh())} />;

  const pendingApprovals = snap?.approvals.filter((a) => a.status === "pending").length ?? 0;
  const simulated = health && !health.providerLive;
  const volatile = health && !health.storageDurable;

  return (
    <div className="shell">
      <nav className="nav" aria-label="Modules">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span className="brand-name">
            CHAPON AI<small>Command Center</small>
          </span>
        </div>
        {MODULES.map((m) => (
          <button key={m.id} type="button" className={`nav-item ${view === m.id ? "active" : ""}`} onClick={() => go(m.id)}>
            <span className="nav-icon" aria-hidden>
              {m.icon}
            </span>
            <span className="nav-label">{m.label}</span>
            {m.id === "approvals" && pendingApprovals ? <span className="nav-badge">{pendingApprovals}</span> : null}
          </button>
        ))}
      </nav>
      <main className="main">
        {simulated || volatile ? (
          <div className="banner">
            {simulated ? "Offline simulator: no Claude API key is configured, so agent output is simulated. " : ""}
            {volatile ? "Storage is in memory: data is lost on restart and not shared between server instances." : ""}
          </div>
        ) : null}
        {error ? (
          <div className="banner banner-error" role="alert">
            {error}
            <button type="button" className="ghost small" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        ) : null}
        {!snap ? (
          <p className="empty">{health?.authMode === "disabled" ? "Access is disabled on this deployment." : "Loading…"}</p>
        ) : view === "command" ? (
          <Command snap={snap} actions={actions} selectedId={missionId} />
        ) : view === "agents" ? (
          <Agents snap={snap} actions={actions} />
        ) : view === "projects" ? (
          <Projects snap={snap} actions={actions} />
        ) : view === "approvals" ? (
          <Approvals snap={snap} actions={actions} />
        ) : view === "intelligence" ? (
          <Intelligence snap={snap} actions={actions} />
        ) : view === "knowledge" ? (
          <Knowledge snap={snap} actions={actions} />
        ) : view === "automation" ? (
          <Automation snap={snap} actions={actions} />
        ) : (
          <Governance snap={snap} actions={actions} />
        )}
      </main>
    </div>
  );
}

function TokenGate({ onSubmit }: { onSubmit: (token: string) => void }) {
  const [token, setToken] = useState("");
  return (
    <div className="gate">
      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          if (token.trim()) onSubmit(token.trim());
        }}
      >
        <h1>CHAPON AI</h1>
        <p className="muted">Enter the Command Center access token. It is kept only for this session.</p>
        <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="current-password" aria-label="Access token" />
        <button type="submit" className="primary" disabled={!token.trim()}>
          Open
        </button>
      </form>
    </div>
  );
}
