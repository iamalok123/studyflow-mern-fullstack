import { Types } from "mongoose";
import Workspace from "../models/Workspace.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import ChatHistory from "../models/ChatHistory.js";

/** Clears AI output that was generated from a document list that has since changed. */
export const invalidateWorkspaceAiArtifacts = async (workspaceId: Types.ObjectId | string, userId: Types.ObjectId | string): Promise<void> => {
  await Promise.all([
    Workspace.updateOne(
      { _id: workspaceId, userId },
      {
        $set: {
          summary: "",
          summaryGeneratedAt: null,
          mindmap: null,
        },
      }
    ),
    Flashcard.deleteMany({ workspaceId, userId }),
    Quiz.deleteMany({ workspaceId, userId }),
    ChatHistory.deleteMany({ workspaceId, userId }),
  ]);
};
