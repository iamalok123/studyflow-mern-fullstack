import { describe, it, expect, vi, afterEach } from "vitest";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import Document from "../models/Document.js";

process.env.JWT_SECRET = "test-secret";
process.env.GOOGLE_CLIENT_ID = "test-client";

const res = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn() }) as any;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Google sign-in onto an existing password account", () => {
  it("removes the unverified password, so whoever registered it can no longer sign in", async () => {
    vi.spyOn(OAuth2Client.prototype, "verifyIdToken").mockResolvedValue({
      getPayload: () => ({ sub: "g-1", email: "owner@example.test", email_verified: true }),
    } as any);
    const existing: any = { _id: "0123456789abcdef01234567", email: "owner@example.test", password: "hash", save: vi.fn() };
    vi.spyOn(User, "findOne").mockResolvedValueOnce(null).mockResolvedValueOnce(existing);
    const { googleLogin } = await import("../controllers/authController.js");
    await googleLogin({ body: { credential: "x" } } as any, res(), vi.fn());
    expect(existing.password).toBeUndefined();
    expect(existing.save).toHaveBeenCalled();
  });
});

describe("Uploading a file that already belongs to someone else", () => {
  it("is refused", async () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "demo");
    vi.spyOn(Document, "exists").mockResolvedValue({ _id: "other" } as any);
    const create = vi.spyOn(Document, "create");
    const { uploadDocument } = await import("../controllers/documentController.js");
    const response = res();
    await uploadDocument(
      {
        user: { _id: "0123456789abcdef01234567" },
        body: {
          title: "Theirs",
          fileName: "a.pdf",
          cloudinaryUrl: "https://res.cloudinary.com/demo/image/upload/v1/studyflow/documents/abc.pdf",
          cloudinaryPublicId: "studyflow/documents/abc",
        },
      } as any,
      response,
      vi.fn()
    );
    expect(response.status).toHaveBeenCalledWith(403);
    expect(create).not.toHaveBeenCalled();
  });
});

describe("public health check", () => {
  it("does not expose the database host or error details", async () => {
    const { publicDbStatus } = await import("../config/db.js");
    expect(Object.keys(publicDbStatus())).toEqual(["status"]);
  });
});
