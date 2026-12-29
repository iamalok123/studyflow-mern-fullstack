import { Request, Response, NextFunction } from "express";
import Document from "../models/Document.js";
import DocumentChunk from "../models/DocumentChunk.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import ChatHistory from "../models/ChatHistory.js";
import Workspace from "../models/Workspace.js";
import { extractTextFromPDF } from "../utils/pdfParser.js";
import { recursiveChunkText } from "../utils/textChunker.js";
import { generateDocumentEmbeddings } from "../utils/embeddingService.js";
import getCloudinary from "../config/cloudinary.js";
import { isValidCloudinaryUrl, isValidCloudinaryPublicId } from "../utils/securityValidators.js";
import { invalidateWorkspaceAiArtifacts } from "../utils/workspaceArtifacts.js";
import mongoose from "mongoose";

// @desc    Get Cloudinary signature for direct upload
// @route   GET /api/documents/upload-signature
// @access  Private
export const getUploadSignature = (_req: Request, res: Response, next: NextFunction): void => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = "studyflow/documents";

    if (!process.env.CLOUDINARY_API_SECRET) {
      throw new Error("CLOUDINARY_API_SECRET is not configured");
    }

    // Generate signature
    const signature = getCloudinary().utils.api_sign_request(
      {
        timestamp: timestamp,
        folder: folder,
      },
      process.env.CLOUDINARY_API_SECRET
    );

    res.status(200).json({
      success: true,
      signature,
      timestamp,
      folder,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload PDF document metadata (file is uploaded directly to Cloudinary by frontend)
// @route   POST /api/documents/upload
// @access  Private
export const uploadDocument = async ( req: Request, res: Response, next: NextFunction ): Promise<void | Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }

    const {
      title,
      cloudinaryUrl,
      cloudinaryPublicId,
      fileSize,
      extractedText: clientExtractedText,
      attemptServerExtraction,
      fileName,
      workspaceId,
    } = req.body;

    if (!title?.trim() || !cloudinaryUrl || !cloudinaryPublicId || !fileName) {
      return res.status(400).json({
        success: false,
        error: "Missing required document data",
        statusCode: 400,
      });
    }

    // SSRF & Asset Security Validation: Ensure URL and Public ID are genuine Cloudinary assets
    if (!isValidCloudinaryUrl(cloudinaryUrl)) {
      return res.status(400).json({
        success: false,
        error: "Invalid or untrusted document URL. Must be a secure Cloudinary asset.",
        statusCode: 400,
      });
    }

    if (!isValidCloudinaryPublicId(cloudinaryPublicId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document public ID format.",
        statusCode: 400,
      });
    }

    // Deleting a document deletes its file, so a file another account holds cannot be claimed.
    if (await Document.exists({ cloudinaryPublicId: String(cloudinaryPublicId), userId: { $ne: req.user._id } })) {
      return res.status(403).json({
        success: false,
        error: "This file belongs to another account.",
        statusCode: 403,
      });
    }

    let extractedText = clientExtractedText || "";
    let message = "Document uploaded and indexed into vector database successfully.";

    // Tier 2 Fallback: If client says it might be a scanned PDF and requests server extraction
    if (attemptServerExtraction) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s network timeout

        const response = await fetch(cloudinaryUrl, {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const contentLength = response.headers.get("content-length");
          const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15MB maximum
          if (contentLength && parseInt(contentLength, 10) > MAX_PDF_BYTES) {
            throw new Error("File exceeds 15MB limit for server-side processing");
          }

          let buffer: Buffer;
          if (response.body) {
            const reader = response.body.getReader();
            const chunks: Uint8Array[] = [];
            let totalBytes = 0;

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value) {
                totalBytes += value.length;
                if (totalBytes > MAX_PDF_BYTES) {
                  await reader.cancel();
                  throw new Error("File stream exceeded 15MB limit");
                }
                chunks.push(value);
              }
            }
            buffer = Buffer.concat(chunks);
          } else {
            const arrayBuffer = await response.arrayBuffer();
            buffer = Buffer.from(arrayBuffer);
          }

          const { text } = await extractTextFromPDF(buffer);
          if (text && text.trim().length > 100) {
            extractedText = text;
            message = "Document uploaded and processed with server fallback.";
          }
        }
      } catch (processingError: any) {
        console.error("Server fallback PDF processing failed:", processingError.message);
      }
    }

    // Chunk text semantically with page retention
    const rawChunks = extractedText && extractedText.trim().length > 50
      ? recursiveChunkText(extractedText, 1500, 200)
      : [];

    if (rawChunks.length === 0) {
      message = "Document uploaded, but no readable text could be extracted. AI features may not work.";
    }

    const validWorkspaceId = workspaceId && mongoose.Types.ObjectId.isValid(workspaceId)
      ? new mongoose.Types.ObjectId(workspaceId)
      : null;

    // 1. Create document entry
    const document = await Document.create({
      userId: req.user!._id,
      title: title.trim(),
      fileName,
      filePath: cloudinaryUrl,
      cloudinaryPublicId,
      fileSize,
      extractedText,
      totalChunks: rawChunks.length,
      vectorStatus: rawChunks.length > 0 ? "indexed" : "no_text",
      chunks: [],
      status: "Ready", // the PDF can be read even without text; vectorStatus records that
    });

    // 2. Generate embeddings and store in DocumentChunk collection
    if (rawChunks.length > 0) {
      try {
        const chunkTexts = rawChunks.map((c) => c.content);
        const embeddings = await generateDocumentEmbeddings(chunkTexts);

        const chunkDocuments = rawChunks.map((chunk, index) => ({
          userId: req.user!._id,
          documentId: document._id,
          workspaceId: validWorkspaceId,
          chunkIndex: chunk.chunkIndex,
          pageNumber: chunk.pageNumber || 1,
          content: chunk.content,
          characterCount: chunk.characterCount || chunk.content.length,
          embedding: embeddings[index] ?? undefined,
        }));

        await DocumentChunk.insertMany(chunkDocuments);

        // Still searchable by keyword, see vectorSearchService
        if (embeddings.some((embedding) => !embedding)) {
          document.vectorStatus = "failed";
          await document.save();
        }
      } catch (embedError: any) {
        console.error("Indexing failed during upload:", embedError?.message || embedError);
        document.vectorStatus = "failed";
        await document.save();
      }
    }

    if (validWorkspaceId) {
      const updatedWorkspace = await Workspace.findOneAndUpdate(
        { _id: validWorkspaceId, userId: req.user._id },
        { $addToSet: { documents: document._id } },
        { new: false }
      );

      if (updatedWorkspace) {
        await invalidateWorkspaceAiArtifacts(validWorkspaceId, req.user._id);
      }
    }

    // The text can be megabytes and the client already has it
    const { extractedText: _extractedText, ...documentData } = document.toObject();

    res.status(201).json({
      success: true,
      data: documentData,
      message,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all user documents
// @route   GET /api/documents
// @access  Private
export const getDocuments = async ( req: Request, res: Response, next: NextFunction ): Promise<void | Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }

    const userId = req.user._id;
    const countByDocument = [
      { $match: { userId, documentId: { $ne: null } } },
      { $group: { _id: "$documentId", count: { $sum: 1 } } },
    ];

    const [userDocuments, flashcardCounts, quizCounts] = await Promise.all([
      Document.find({ userId })
        .select("-extractedText -chunks -mindmap")
        .sort({ uploadDate: -1 })
        .lean(),
      Flashcard.aggregate(countByDocument),
      Quiz.aggregate(countByDocument),
    ]);

    const toCountMap = (rows: any[]) =>
      new Map<string, number>(rows.map((row) => [String(row._id), row.count]));
    const flashcardCountMap = toCountMap(flashcardCounts);
    const quizCountMap = toCountMap(quizCounts);

    const documents = userDocuments.map((document) => ({
      ...document,
      flashcardCount: flashcardCountMap.get(String(document._id)) ?? 0,
      quizCount: quizCountMap.get(String(document._id)) ?? 0,
    }));

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single document by ID
// @route   GET /api/documents/:id
// @access  Private
export const getDocument = async ( req: Request, res: Response, next: NextFunction ): Promise<void | Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }

    const documentId = req.params.id as string;
    const userId = req.user._id;
    const lastAccessed = new Date();

    const [document, flashcardCount, quizCount] = await Promise.all([
      Document.findOne({ _id: documentId, userId }).select("-extractedText -chunks").lean(),
      Flashcard.countDocuments({ documentId, userId }),
      Quiz.countDocuments({ documentId, userId }),
      Document.updateOne({ _id: documentId, userId }, { $set: { lastAccessed } }),
    ]);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
        statusCode: 404,
      });
    }

    res.status(200).json({
      success: true,
      data: { ...document, lastAccessed, flashcardCount, quizCount },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete document and all associated data
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async ( req: Request, res: Response, next: NextFunction ): Promise<void | Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }

    const document = await Document.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).select("cloudinaryPublicId");

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
        statusCode: 404,
      });
    }

    // Delete PDF from Cloudinary with safe public ID check
    if (document.cloudinaryPublicId && isValidCloudinaryPublicId(document.cloudinaryPublicId)) {
      try {
        const result = await getCloudinary().uploader.destroy(document.cloudinaryPublicId, {
          resource_type: "image",
        });
        if (result.result !== "ok") {
          await getCloudinary().uploader.destroy(document.cloudinaryPublicId, {
            resource_type: "raw",
          });
        }
      } catch (cloudErr: any) {
        console.warn("Could not delete Cloudinary file:", cloudErr.message);
      }
    }

    const affectedWorkspaces = await Workspace.find({
      userId: req.user._id,
      documents: document._id,
    }).select("_id");
    const affectedWorkspaceIds = affectedWorkspaces.map((workspace) => workspace._id);

    // Delete document-specific DB records and update workspaces in parallel
    await Promise.all([
      DocumentChunk.deleteMany({ documentId: document._id }),
      Flashcard.deleteMany({ documentId: document._id, userId: req.user._id }),
      Quiz.deleteMany({ documentId: document._id, userId: req.user._id }),
      ChatHistory.deleteMany({ documentId: document._id, userId: req.user._id }),
      Workspace.updateMany(
        { userId: req.user._id, documents: document._id },
        { $pull: { documents: document._id } }
      ),
      affectedWorkspaceIds.length > 0
        ? Workspace.updateMany(
            { _id: { $in: affectedWorkspaceIds }, userId: req.user._id },
            {
              $set: {
                summary: "",
                summaryGeneratedAt: null,
                mindmap: null,
              },
            }
          )
        : Promise.resolve(),
    ]);

    await document.deleteOne();

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
