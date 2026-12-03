import { Orchestrator } from "@/core/orchestrator";
import { ClaudeProvider, DEFAULT_MODEL, type Effort } from "@/llm/claude";
import { OfflineProvider } from "@/llm/offline";
import type { LlmProvider } from "@/llm/provider";
import { MemoryStore } from "@/store/memory";
import type { Store } from "@/store/store";
import { resolveAuthConfig, type AuthConfig } from "./auth";

export interface Runtime {
  orchestrator: Orchestrator;
  store: Store;
  llm: LlmProvider;
  auth: AuthConfig;
}

type Env = Record<string, string | undefined>;

const EFFORTS: readonly Effort[] = ["low", "medium", "high", "xhigh", "max"];
const effort = (value: string | undefined): Effort | undefined =>
  EFFORTS.includes(value as Effort) ? (value as Effort) : undefined;

/**
 * Chooses the model provider. Claude is used when an API key is configured;
 * otherwise the offline simulator, whose output is labelled as simulated.
 * CHAPON_LLM=offline forces the simulator (useful for demos without cost).
 */
export function selectProvider(env: Env = process.env): LlmProvider {
  const forced = env.CHAPON_LLM?.trim().toLowerCase();
  if (forced === "offline" || (!env.ANTHROPIC_API_KEY && forced !== "claude")) return new OfflineProvider();
  return new ClaudeProvider({
    model: env.CHAPON_MODEL?.trim() || DEFAULT_MODEL,
    planningEffort: effort(env.CHAPON_PLANNING_EFFORT),
    executionEffort: effort(env.CHAPON_EXECUTION_EFFORT),
  });
}

export function createRuntime(env: Env = process.env): Runtime {
  // Supabase persistence is the next milestone; until then data is in memory.
  const store = new MemoryStore();
  const llm = selectProvider(env);
  return { store, llm, auth: resolveAuthConfig(env), orchestrator: new Orchestrator({ store, llm }) };
}

const globalForRuntime = globalThis as unknown as { __chaponRuntime?: Runtime };

/** One runtime per server process (survives hot reloads in development). */
export function getRuntime(): Runtime {
  globalForRuntime.__chaponRuntime ??= createRuntime();
  return globalForRuntime.__chaponRuntime;
}
