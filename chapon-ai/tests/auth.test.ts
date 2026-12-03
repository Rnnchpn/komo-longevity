import { describe, expect, it } from "vitest";
import { authorize, resolveAuthConfig } from "@/server/auth";

const TOKEN = "t".repeat(40);
const bearer = (token: string) => new Headers({ authorization: `Bearer ${token}` });

describe("access control", () => {
  it("is closed by default in production builds", () => {
    const config = resolveAuthConfig({ NODE_ENV: "production" });
    expect(config.mode).toBe("disabled");
    expect(authorize(new Headers(), config)).toMatchObject({ ok: false, status: 503 });
  });

  it("allows dev mode locally but never on a production deployment", () => {
    expect(resolveAuthConfig({ NODE_ENV: "development" }).mode).toBe("dev");
    expect(resolveAuthConfig({ CHAPON_AUTH_MODE: "dev", VERCEL_ENV: "production" }).mode).toBe("disabled");
    expect(resolveAuthConfig({ CHAPON_AUTH_MODE: "dev", VERCEL_ENV: "preview" }).mode).toBe("dev");
  });

  it("refuses token mode with a missing or short token", () => {
    expect(resolveAuthConfig({ CHAPON_AUTH_MODE: "token" }).mode).toBe("disabled");
    expect(resolveAuthConfig({ CHAPON_AUTH_MODE: "token", CHAPON_API_TOKEN: "short" }).mode).toBe("disabled");
    expect(resolveAuthConfig({ CHAPON_AUTH_MODE: "nonsense" }).mode).toBe("disabled");
  });

  it("accepts only the exact bearer token", () => {
    const config = resolveAuthConfig({ CHAPON_AUTH_MODE: "token", CHAPON_API_TOKEN: TOKEN, NODE_ENV: "production" });
    expect(config.mode).toBe("token");
    expect(authorize(bearer(TOKEN), config)).toEqual({ ok: true, actor: "founder" });
    expect(authorize(bearer(`${TOKEN}x`), config)).toMatchObject({ ok: false, status: 401 });
    expect(authorize(bearer("wrong"), config)).toMatchObject({ ok: false, status: 401 });
    expect(authorize(new Headers(), config)).toMatchObject({ ok: false, status: 401 });
  });
});
