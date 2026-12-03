import { getRuntime } from "@/server/runtime";
import { json } from "@/server/http";

export const dynamic = "force-dynamic";

/** Unauthenticated liveness check. Reports modes only, never secrets. */
export async function GET() {
  const { llm, store, auth } = getRuntime();
  return json({
    ok: true,
    service: "chapon-ai",
    provider: llm.id,
    providerLive: llm.live,
    storage: store.kind,
    storageDurable: store.durable,
    authMode: auth.mode,
  });
}
