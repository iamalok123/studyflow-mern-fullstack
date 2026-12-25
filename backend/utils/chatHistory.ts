import { Types } from "mongoose";
import ChatHistory from "../models/ChatHistory.js";
import { IChatMessage, ICitation } from "../types/models.js";

const MAX_STORED_MESSAGES = 100;
const MAX_MESSAGE_LENGTH = 12000; // maxlength in the ChatHistory schema
const PROMPT_MESSAGES = 14; // last 7 questions & answers

/** Identifies one conversation: a user with either a document or a workspace. */
export type ChatScope = { userId: Types.ObjectId } & (
  | { documentId: Types.ObjectId }
  | { workspaceId: Types.ObjectId }
);

export const loadRecentMessages = async (scope: ChatScope): Promise<IChatMessage[]> => {
  const history = await ChatHistory.findOne(scope).slice("messages", -PROMPT_MESSAGES).lean();
  return history?.messages ?? [];
};

export interface ChatExchange {
  question: string;
  answer: string;
  chunkIndices: number[];
  citations: ICitation[];
}

export const appendExchange = async (
  scope: ChatScope,
  { question, answer, chunkIndices, citations }: ChatExchange
): Promise<void> => {
  // $push skips schema validators, so the length limit is applied here
  const clamp = (content: string) => content.slice(0, MAX_MESSAGE_LENGTH);

  await ChatHistory.updateOne(
    scope,
    {
      $push: {
        messages: {
          $each: [
            { role: "user", content: clamp(question), timestamp: new Date(), relevantChunks: [] },
            {
              role: "assistant",
              content: clamp(answer),
              timestamp: new Date(),
              relevantChunks: chunkIndices,
              citations,
            },
          ],
          $slice: -MAX_STORED_MESSAGES,
        },
      },
    },
    { upsert: true }
  );
};
