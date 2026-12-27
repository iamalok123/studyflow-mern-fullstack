import { NextFunction, Request, Response } from "express";
import { verifyTurnstile } from "../utils/turnstile.js";

// Cloudflare documents tokens as at most 2048 characters.
const MAX_TOKEN_LENGTH = 2048;

/** Stops bots on login and sign-up. Does nothing until TURNSTILE_SECRET_KEY is set. */
export const requireTurnstile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  if (!process.env.TURNSTILE_SECRET_KEY) return next();

  const token = typeof req.body?.turnstileToken === "string" ? req.body.turnstileToken : "";
  if (!token || token.length > MAX_TOKEN_LENGTH) {
    res.status(400).json({ success: false, error: "Please complete the security check", statusCode: 400 });
    return;
  }

  try {
    if (await verifyTurnstile(token, req.ip)) return next();
    res.status(403).json({ success: false, error: "Security check failed, please try again", statusCode: 403 });
  } catch (error) {
    console.error("Turnstile verification failed:", (error as Error)?.message || error);
    res.status(503).json({ success: false, error: "Security check unavailable, try again", statusCode: 503 });
  }
};
