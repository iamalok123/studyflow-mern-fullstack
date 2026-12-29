import { describe, it, expect, vi, beforeEach } from "vitest";

process.env.CLOUDINARY_API_SECRET = "mock_secret_12345";
process.env.CLOUDINARY_API_KEY = "mock_key_12345";
process.env.CLOUDINARY_CLOUD_NAME = "mock_cloud";

vi.mock("../config/cloudinary.js", () => ({
  default: () => ({
    utils: {
      api_sign_request: vi.fn().mockReturnValue("mocked_signature_xyz"),
    },
    uploader: {
      destroy: vi.fn().mockResolvedValue({ result: "ok" }),
    },
  }),
}));

describe("Document Controller Unit Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Cloudinary Upload Signature", () => {
    it("should generate a valid upload signature with timestamp and folder", async () => {
      const mockReq: any = {};
      const mockRes: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const mockNext = vi.fn();

      const { getUploadSignature } = await import("../controllers/documentController.js");
      getUploadSignature(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          folder: "studyflow/documents",
          cloudName: "mock_cloud",
          apiKey: "mock_key_12345",
          signature: "mocked_signature_xyz",
        })
      );
    });
  });

  describe("Document Upload Validation", () => {
    it("should return 400 when essential upload metadata is missing", async () => {
      const mockReq: any = {
        user: { _id: "user_test_1" },
        body: { title: "My Notes" }, // missing cloudinaryUrl, cloudinaryPublicId, fileName
      };
      const mockRes: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const mockNext = vi.fn();

      const { uploadDocument } = await import("../controllers/documentController.js");
      await uploadDocument(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: "Missing required document data",
        })
      );
    });

    it("should return 401 when unauthenticated user attempts to upload", async () => {
      const mockReq: any = {
        user: undefined,
        body: { title: "Notes", cloudinaryUrl: "https://cloud/doc.pdf", cloudinaryPublicId: "doc_1", fileName: "doc.pdf" },
      };
      const mockRes: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const mockNext = vi.fn();

      const { uploadDocument } = await import("../controllers/documentController.js");
      await uploadDocument(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: "Unauthorized",
        })
      );
    });
  });

  describe("Uploading a PDF without readable text", () => {
    it("saves the document instead of failing", async () => {
      vi.stubEnv("CLOUDINARY_CLOUD_NAME", "demo");
      const { default: Document } = await import("../models/Document.js");
      vi.spyOn(Document, "exists").mockResolvedValue(null);
      const insertOne = vi.spyOn(Document.collection, "insertOne").mockResolvedValue({ acknowledged: true } as any);
      const { uploadDocument } = await import("../controllers/documentController.js");
      const res: any = { status: vi.fn().mockReturnThis(), json: vi.fn() };
      const next = vi.fn();

      await uploadDocument(
        {
          user: { _id: "0123456789abcdef01234567" },
          body: {
            title: "Scanned notes",
            cloudinaryUrl: "https://res.cloudinary.com/demo/image/upload/v1/studyflow/documents/scan.pdf",
            cloudinaryPublicId: "studyflow/documents/scan",
            fileName: "scan.pdf",
            fileSize: 1000,
            extractedText: "",
          },
        } as any,
        res,
        next
      );

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(insertOne.mock.calls[0][0]).toMatchObject({ status: "Ready", vectorStatus: "no_text", totalChunks: 0 });
      insertOne.mockRestore();
      vi.unstubAllEnvs();
    });
  });

  describe("Document Retrieval & Access", () => {
    it("should reject getDocument without authenticated user", async () => {
      const mockReq: any = { user: undefined, params: { id: "doc123" } };
      const mockRes: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const mockNext = vi.fn();

      const { getDocument } = await import("../controllers/documentController.js");
      await getDocument(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it("should reject getDocuments list without authenticated user", async () => {
      const mockReq: any = { user: undefined };
      const mockRes: any = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      const mockNext = vi.fn();

      const { getDocuments } = await import("../controllers/documentController.js");
      await getDocuments(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });
  });
});
