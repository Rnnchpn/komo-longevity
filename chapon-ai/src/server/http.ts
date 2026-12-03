import { NextResponse } from "next/server";
import { z } from "zod";
import { OrchestratorError } from "@/core/orchestrator";
import { authorize } from "./auth";
import { getRuntime, type Runtime } from "./runtime";

export interface RequestContext {
  runtime: Runtime;
  actor: string;
}

const STATUS: Record<OrchestratorError["code"], number> = { not_found: 404, conflict: 409, invalid: 400 };

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });
}

/** Authenticates the request, runs the handler and maps errors to HTTP responses. */
export async function handle(request: Request, handler: (ctx: RequestContext) => Promise<unknown>) {
  const runtime = getRuntime();
  const auth = authorize(request.headers, runtime.auth);
  if (!auth.ok) return json({ error: auth.message, authMode: runtime.auth.mode }, auth.status);
  try {
    return json(await handler({ runtime, actor: auth.actor }));
  } catch (error) {
    if (error instanceof OrchestratorError) return json({ error: error.message }, STATUS[error.code]);
    if (error instanceof z.ZodError) {
      return json({ error: "Invalid request.", issues: error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }, 400);
    }
    console.error("[chapon-ai] unhandled API error", error);
    return json({ error: "Internal error." }, 500);
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new OrchestratorError("The request body must be JSON.", "invalid");
  }
}
