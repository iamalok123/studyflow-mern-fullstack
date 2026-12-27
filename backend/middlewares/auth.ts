import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

interface JwtPayloadWithId extends jwt.JwtPayload {
  id: string;
}

/**
 * Users confirmed to exist, kept for a minute per server instance. Handlers only read req.user._id,
 * so a page that makes several API calls skips repeating the same database lookup.
 */
const CHECK_TTL_MS = 60_000;
const MAX_CACHED = 5000;
const confirmed = new Map<string, number>();

/** Drop a user from the cache, e.g. after their account changes. */
export const forgetUser = (id: string): void => {
  confirmed.delete(String(id));
};

const userExists = async (id: string): Promise<boolean> => {
  const until = confirmed.get(id);
  if (until && until > Date.now()) return true;
  const found = await User.exists({ _id: id });
  if (!found) {
    confirmed.delete(id);
    return false;
  }
  if (confirmed.size >= MAX_CACHED) confirmed.clear();
  confirmed.set(id, Date.now() + CHECK_TTL_MS);
  return true;
};

const protect = async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
  let token: string | undefined;

  // Check if token is present in authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // If token is not found
      if (!token) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized [Bearer token not found]",
          statusCode: 401,
        });
      }

      // Verify token
      if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      }) as JwtPayloadWithId;
      if (!decoded?.id || !(await userExists(String(decoded.id)))) {
        return res.status(401).json({
          success: false,
          error: "Unauthorized [User not found]",
          statusCode: 401,
        });
      }

      req.user = { _id: new mongoose.Types.ObjectId(String(decoded.id)) } as any;
      return next();
    } catch (error: any) {
      console.error("Auth MiddlewareError: ", error.message);
      if (error.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          error: "Unauthorized [Token Expired]",
          statusCode: 401,
        });
      }
      return res.status(401).json({
        success: false,
        error: "Unauthorized [Token failed]",
        statusCode: 401,
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Unauthorized [Token not found]",
      statusCode: 401,
    });
  }
};

export default protect;
