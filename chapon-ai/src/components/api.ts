"use client";

import type { Snapshot } from "@/server/snapshot";

const TOKEN_KEY = "chapon.accessToken";

/** Session-only storage: the token is gone when the tab or app is closed. */
export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : window.sessionStorage.getItem(TOKEN_KEY)),
  set: (token: string) => window.sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => window.sessionStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body) headers.set("Content-Type", "application/json");
  const response = await fetch(path, { ...init, headers, cache: "no-store" });
  const body = (await response.json().catch(() => ({}))) as { error?: string; issues?: string[] };
  if (!response.ok) {
    const detail = body.issues?.length ? ` (${body.issues.join("; ")})` : "";
    throw new ApiError(`${body.error ?? `Request failed (${response.status})`}${detail}`, response.status);
  }
  return body as T;
}

export interface Health {
  ok: boolean;
  provider: string;
  providerLive: boolean;
  storage: string;
  storageDurable: boolean;
  authMode: "disabled" | "dev" | "token";
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });

export const api = {
  health: () => request<Health>("/api/health"),
  state: () => request<Snapshot>("/api/state"),
  submit: (instruction: string) => post<{ mission: { id: string; status: string } }>("/api/missions", { instruction }),
  run: (missionId: string, steps = 1) =>
    post<{ mission: { id: string; status: string } }>(`/api/missions/${encodeURIComponent(missionId)}/run?steps=${steps}`),
  cancel: (missionId: string) => post(`/api/missions/${encodeURIComponent(missionId)}/cancel`),
  decide: (approvalId: string, decision: "approved" | "rejected", note?: string) =>
    post(`/api/approvals/${encodeURIComponent(approvalId)}`, { decision, note }),
  addKnowledge: (input: { domain: string; statement: string; status: string; sensitivity: string }) =>
    post("/api/knowledge", input),
  setKnowledgeStatus: (id: string, status: string) =>
    request(`/api/knowledge/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
