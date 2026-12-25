import mongoose from "mongoose";
import { IDocument } from "../types/models.js";
import { mindmapSchema } from "./mindmapSchema.js";

const documentSchema = new mongoose.Schema<IDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [120, "Document title cannot exceed 120 characters."],
    },
    fileName: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    cloudinaryPublicId: {
      type: String,
      default: null,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    extractedText: {
      type: String,
      maxlength: [4000000, "Extracted text is too large to store."],
      default: "",
    },
    totalChunks: {
      type: Number,
      default: 0,
    },
    vectorStatus: {
      type: String,
      enum: ["pending", "indexed", "failed", "no_text"],
      default: "pending",
    },
    chunks: {
      type: [
        {
          content: {
            type: String,
            required: true,
          },
          pageNumber: {
            type: Number,
            default: 0,
          },
          chunkIndex: {
            type: Number,
            required: true,
          },
        },
      ],
      default: [],
    },
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    lastAccessed: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Processing", "Ready", "Failed"],
      default: "Processing",
    },
    mindmap: {
      type: mindmapSchema,
      default: null,
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
documentSchema.index({ userId: 1, uploadDate: -1 });
documentSchema.index({ userId: 1, lastAccessed: -1 });

const Document = mongoose.model<IDocument>("Document", documentSchema);

export default Document;
