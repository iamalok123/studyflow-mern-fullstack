import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockJsonResponse } from "./helpers/mockHttp.js";

const run = async (body: Record<string, unknown> = {}) => {
  const { requireTurnstile } = await import("../middlewares/turnstile.js");
  const res = mockJsonResponse();
  const next = vi.fn();
  await requireTurnstile({ body, ip: "203.0.113.9", headers: {} } as any, res, next);
  return { res, next };
};

const siteverify = (payload: unknown) =>
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 }));

describe("Cloudflare Turnstile check", () => {
  beforeEach(() => vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret"));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("passes through when TURNSTILE_SECRET_KEY is unset", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const fetch = vi.spyOn(globalThis, "fetch");
    const { next } = await run();
    expect(next).toHaveBeenCalledOnce();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks for the check when the token is missing", async () => {
    const { res, next } = await run();
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: "Please complete the security check" }));
  });

  it("rejects an oversized token without calling Cloudflare", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    const { res, next } = await run({ turnstileToken: "x".repeat(2049) });
    expect(next).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("lets a verified person through and sends Cloudflare the secret, token and IP", async () => {
    const fetch = siteverify({ success: true });
    const { next } = await run({ turnstileToken: "token-123" });
    expect(next).toHaveBeenCalledOnce();
    const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    const sent = new URLSearchParams(String(init.body));
    expect(Object.fromEntries(sent)).toEqual({ secret: "test-secret", response: "token-123", remoteip: "203.0.113.9" });
  });

  it("refuses a token Cloudflare rejects", async () => {
    siteverify({ success: false, "error-codes": ["invalid-input-response"] });
    const { res, next } = await run({ turnstileToken: "bad" });
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it("says the check is unavailable when Cloudflare can't be reached", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network down"));
    const { res, next } = await run({ turnstileToken: "token-123" });
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ error: "Security check unavailable, try again" }));
  });
});

describe("auth routes", () => {
  const handlersFor = async (path: string) => {
    const { default: router } = await import("../routes/authRoutes.js");
    const layer = (router as any).stack.find((entry: any) => entry.route?.path === path);
    return layer.route.stack.map((entry: any) => entry.handle);
  };

  it("checks Turnstile on login and sign-up", async () => {
    const { requireTurnstile } = await import("../middlewares/turnstile.js");
    expect(await handlersFor("/login")).toContain(requireTurnstile);
    expect(await handlersFor("/register")).toContain(requireTurnstile);
  });

  it("does not ask Google sign-ins for Turnstile", async () => {
    const { requireTurnstile } = await import("../middlewares/turnstile.js");
    expect(await handlersFor("/google")).not.toContain(requireTurnstile);
  });
});
