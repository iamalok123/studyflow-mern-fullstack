import { describe, it, expect, vi, beforeEach } from "vitest";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import protect, { forgetUser } from "../middlewares/auth.js";

const res = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn() }) as any;

describe("protect middleware user check", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
    vi.restoreAllMocks();
  });

  it("checks the user once, then reuses the result for later requests", async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const token = jwt.sign({ id }, "test-secret", { algorithm: "HS256" });
    const exists = vi.spyOn(User, "exists").mockResolvedValue({ _id: id } as any);
    const next = vi.fn();

    for (let i = 0; i < 2; i++) {
      const req: any = { headers: { authorization: `Bearer ${token}` } };
      await protect(req, res(), next);
      expect(String(req.user._id)).toBe(id);
    }
    expect(next).toHaveBeenCalledTimes(2);
    expect(exists).toHaveBeenCalledTimes(1);
  });

  it("rejects a token for a user that no longer exists", async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const token = jwt.sign({ id }, "test-secret", { algorithm: "HS256" });
    vi.spyOn(User, "exists").mockResolvedValue(null);
    const response = res();
    const next = vi.fn();
    await protect({ headers: { authorization: `Bearer ${token}` } } as any, response, next);
    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("checks again after the user is forgotten", async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const token = jwt.sign({ id }, "test-secret", { algorithm: "HS256" });
    const exists = vi.spyOn(User, "exists").mockResolvedValue({ _id: id } as any);
    await protect({ headers: { authorization: `Bearer ${token}` } } as any, res(), vi.fn());
    forgetUser(id);
    await protect({ headers: { authorization: `Bearer ${token}` } } as any, res(), vi.fn());
    expect(exists).toHaveBeenCalledTimes(2);
  });
});
