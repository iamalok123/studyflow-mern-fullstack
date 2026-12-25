import { Request, Response } from "express";
import { Types } from "mongoose";
import ChatHistory from "../../models/ChatHistory.js";
import { ICitation } from "../../types/models.js";
import { appendExchange, ChatScope, loadRecentMessages } from "../../utils/chatHistory.js";
import { buildCitations } from "../../utils/citations.js";
import * as geminiService from "../../utils/geminiService.js";
import { HttpError } from "../../utils/httpError.js";
import { runSse } from "../../utils/sse.js";
import { searchSimilarChunks, SearchOptions } from "../../utils/vectorSearchService.js";
import { authed, findReadyDocument, findReadyDocumentIds, findWorkspace } from "./sources.js";

const CHAT_CHUNKS = 5; // enough context for an answer while keeping time to first token low

interface AnswerOptions {
  label: string;
  question: string;
  scope: ChatScope;
  searchIn: Pick<SearchOptions, "documentId" | "workspaceId" | "documentIds">;
  sortCitations?: (a: ICitation, b: ICitation) => number;
}

const streamAnswer = (
  res: Response,
  { label, question, scope, searchIn, sortCitations }: AnswerOptions
): Promise<void> =>
  runSse(res, label, async (stream) => {
    stream.status("searching");
    const [chunks, history] = await Promise.all([
      searchSimilarChunks({
        ...searchIn,
        userId: scope.userId,
        query: question,
        limit: CHAT_CHUNKS,
      }),
      loadRecentMessages(scope),
    ]);

    const citations = buildCitations(chunks);
    if (sortCitations) citations.sort(sortCitations);
    stream.status("reading");
    stream.citations(citations);

    const answer = await geminiService.streamChatWithContext({
      question,
      chunks,
      history,
      onChunk: stream.text,
      signal: stream.signal,
    });

    // Clients stop reading at [DONE], so they don't wait for the save. The response
    // must stay open until it finishes: serverless hosts may freeze after res.end().
    stream.done();
    if (answer.trim()) {
      await appendExchange(scope, {
        question,
        answer,
        chunkIndices: chunks.map((chunk) => chunk.chunkIndex),
        citations,
      });
    }
  });

const requireQuestion = (req: Request): string => {
  if (!req.body.question) throw new HttpError(400, "Please provide a question");
  return req.body.question;
};

// @desc    Stream chat with document (SSE)
// @route   POST /api/ai/stream-chat (alias: /api/ai/chat)
// @access  Private
export const streamChat = authed(async (req, res, userId) => {
  const question = requireQuestion(req);
  const document = await findReadyDocument(req.body.documentId, userId);

  await streamAnswer(res, {
    label: "streamChat",
    question,
    scope: { userId, documentId: document._id },
    searchIn: { documentId: document._id },
    sortCitations: (a, b) => a.pageNumber - b.pageNumber,
  });
});

export const chat = streamChat;

// @desc    Stream workspace multi-document chat (SSE)
// @route   POST /api/ai/workspace-stream-chat (alias: /api/ai/workspace-chat)
// @access  Private
export const workspaceStreamChat = authed(async (req, res, userId) => {
  const question = requireQuestion(req);
  const workspace = await findWorkspace(req.body.workspaceId, userId);
  const documentIds = await findReadyDocumentIds(workspace.documents, userId);
  if (documentIds.length === 0) {
    throw new HttpError(400, "No ready documents found in this workspace to answer your question.");
  }

  await streamAnswer(res, {
    label: "workspaceStreamChat",
    question,
    scope: { userId, workspaceId: workspace._id },
    searchIn: { workspaceId: workspace._id, documentIds },
  });
});

export const workspaceChat = workspaceStreamChat;

const sendHistory = async (
  res: Response,
  scope: { userId: Types.ObjectId; documentId?: string; workspaceId?: string },
  messages: { found: string; empty: string }
) => {
  const history = await ChatHistory.findOne(scope).select("messages").lean();
  res.status(200).json({
    success: true,
    data: history?.messages ?? [],
    message: history ? messages.found : messages.empty,
  });
};

// @desc    Get chat history
// @route   GET /api/ai/chat-history/:documentId
// @access  Private
export const getChatHistory = authed((req, res, userId) =>
  sendHistory(res, { userId, documentId: String(req.params.documentId) }, {
    found: "Chat history retrieved successfully",
    empty: "No chat history found for this document",
  })
);

// @desc    Get workspace chat history
// @route   GET /api/ai/workspace-chat-history/:workspaceId
// @access  Private
export const getWorkspaceChatHistory = authed((req, res, userId) =>
  sendHistory(res, { userId, workspaceId: String(req.params.workspaceId) }, {
    found: "Workspace chat history retrieved successfully",
    empty: "No chat history found for this workspace",
  })
);
