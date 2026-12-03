import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Access control for the Command Center API. Fail-closed by design:
 *
 * - `disabled`: every request is refused. The default in production builds.
 * - `dev`: no credential, actor "founder". Refused when VERCEL_ENV=production.
 * - `token`: `Authorization: Bearer <CHAPON_API_TOKEN>`, compared in constant
 *   time. The token lives only in the hosting provider's environment variables.
 *
 * Supabase Auth (founder account + roles) replaces `token` in the next
 * milestone, once the dedicated CHAPON AI Supabase project exists.
 */
export type AuthMode = "disabled" | "dev" | "token";

export interface AuthConfig {
  mode: AuthMode;
  /** Why the mode was forced to `disabled`, if it was. */
  reason: string | null;
  tokenDigest: Buffer | null;
}

export const MIN_TOKEN_LENGTH = 32;

type Env = Record<string, string | undefined>;

const digest = (value: string) => createHash("sha256").update(value, "utf8").digest();

export function resolveAuthConfig(env: Env = process.env): AuthConfig {
  const requested = (env.CHAPON_AUTH_MODE ?? "").trim().toLowerCase();
  const isProductionBuild = env.NODE_ENV === "production";
  const isProductionDeployment = env.VERCEL_ENV === "production";

  const mode: string = requested || (isProductionBuild ? "disabled" : "dev");
  switch (mode) {
    case "dev":
      if (isProductionDeployment) {
        return { mode: "disabled", reason: "Dev mode is not allowed on a production deployment.", tokenDigest: null };
      }
      return { mode: "dev", reason: null, tokenDigest: null };
    case "token": {
      const token = env.CHAPON_API_TOKEN ?? "";
      if (token.length < MIN_TOKEN_LENGTH) {
        return {
          mode: "disabled",
          reason: `CHAPON_API_TOKEN must be set and at least ${MIN_TOKEN_LENGTH} characters long.`,
          tokenDigest: null,
        };
      }
      return { mode: "token", reason: null, tokenDigest: digest(token) };
    }
    case "disabled":
      return { mode: "disabled", reason: "Access is disabled (CHAPON_AUTH_MODE is not configured).", tokenDigest: null };
    default:
      return { mode: "disabled", reason: `Unknown CHAPON_AUTH_MODE "${mode}".`, tokenDigest: null };
  }
}

export type AuthResult = { ok: true; actor: string } | { ok: false; status: 401 | 503; message: string };

export function authorize(headers: Headers, config: AuthConfig): AuthResult {
  if (config.mode === "disabled") {
    return { ok: false, status: 503, message: config.reason ?? "Access is disabled." };
  }
  if (config.mode === "dev") return { ok: true, actor: "founder" };

  const header = headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match || !config.tokenDigest) return { ok: false, status: 401, message: "Access token required." };
  const presented = digest(match[1]!.trim());
  if (!timingSafeEqual(presented, config.tokenDigest)) {
    return { ok: false, status: 401, message: "Invalid access token." };
  }
  return { ok: true, actor: "founder" };
}
