import mongoose from "mongoose";
import { IMindmap, IMindmapNode } from "../types/models.js";

const mindmapNodeSchema = new mongoose.Schema<IMindmapNode>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [160, "Mindmap node title cannot exceed 160 characters."],
    },
  },
  { _id: false }
);

mindmapNodeSchema.add({
  children: {
    type: [mindmapNodeSchema],
    default: [],
  },
});

export const mindmapSchema = new mongoose.Schema<IMindmap>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [160, "Mindmap title cannot exceed 160 characters."],
    },
    children: {
      type: [mindmapNodeSchema],
      default: [],
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    schemaVersion: {
      type: Number,
      default: 1,
    },
  },
  { _id: false }
);
