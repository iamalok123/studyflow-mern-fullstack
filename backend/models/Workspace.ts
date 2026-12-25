import mongoose from "mongoose";
import { IWorkspace } from "../types/models.js";
import { mindmapSchema } from "./mindmapSchema.js";

const workspaceSchema = new mongoose.Schema<IWorkspace>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Please provide a workspace title."],
      trim: true,
      maxlength: [120, "Workspace title cannot exceed 120 characters."],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters."],
      default: "",
    },
    color: {
      type: String,
      default: "#10B981", // Default Emerald color
    },
    documents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
      },
    ],
    summary: {
      type: String,
      default: "",
    },
    summaryGeneratedAt: {
      type: Date,
      default: null,
    },
    mindmap: {
      type: mindmapSchema,
      default: null,
    },
  },
  { timestamps: true }
);

workspaceSchema.index({ userId: 1, updatedAt: -1 });
workspaceSchema.index({ userId: 1, documents: 1 });

const Workspace = mongoose.model<IWorkspace>("Workspace", workspaceSchema);

export default Workspace;
