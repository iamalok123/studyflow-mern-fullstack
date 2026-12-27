const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Asks Cloudflare whether a Turnstile token is genuine and unused.
 * Resolves false for a rejected token; throws when Cloudflare can't be reached.
 */
export const verifyTurnstile = async (token: string, ip?: string): Promise<boolean> => {
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY || "", response: token });
  if (ip) body.set("remoteip", ip);

  const response = await fetch(SITEVERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Turnstile siteverify returned ${response.status}`);
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
};
