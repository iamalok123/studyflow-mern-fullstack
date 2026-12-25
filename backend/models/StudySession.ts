import mongoose from "mongoose";
import { IStudySession } from "../types/models.js";

const studySessionSchema = new mongoose.Schema<IStudySession>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [1, "Session must be at least 1 minute."],
      max: [180, "Session cannot exceed 180 minutes."],
      validate: [Number.isInteger, "Session length must be a whole number of minutes."],
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

studySessionSchema.index({ userId: 1, completedAt: -1 });

const StudySession = mongoose.model<IStudySession>("StudySession", studySessionSchema);

export default StudySession;
