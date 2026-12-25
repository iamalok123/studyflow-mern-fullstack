import { Response } from "express";
import { Types } from "mongoose";
import Workspace from "../../models/Workspace.js";
import { buildCitations } from "../../utils/citations.js";
import * as geminiService from "../../utils/geminiService.js";
import { HttpError } from "../../utils/httpError.js";
import { runSse } from "../../utils/sse.js";
import { searchSimilarChunks } from "../../utils/vectorSearchService.js";
import {
  authed,
  findReadyDocument,
  findWorkspace,
  loadDocumentText,
  loadWorkspaceText,
} from "./sources.js";

const EXPLAIN_CHUNKS = 3;

const saveWorkspaceSummary = async (
  workspaceId: Types.ObjectId,
  userId: Types.ObjectId,
  summary: string
): Promise<Date> => {
  const summaryGeneratedAt = new Date();
  await Workspace.updateOne(
    { _id: workspaceId, userId },
    { $set: { summary, summaryGeneratedAt } }
  );
  return summaryGeneratedAt;
};

/** Streams a summary; `onComplete` runs only if the whole summary was delivered. */
const streamSummary = (
  res: Response,
  label: string,
  loadText: () => Promise<string>,
  onComplete?: (summary: string) => Promise<unknown>
): Promise<void> =>
  runSse(res, label, async (stream) => {
    stream.status("searching");
    const text = await loadText();
    stream.status("reading");

    const summary = await geminiService.streamSummary(text, {
      onChunk: stream.text,
      signal: stream.signal,
    });
    if (stream.signal.aborted) return;
    if (!summary.trim()) throw new Error("Failed to generate summary");

    stream.done();
    await onComplete?.(summary);
  });

// @desc    Generate summary from document
// @route   POST /api/ai/generate-summary
// @access  Private
export const generateSummary = authed(async (req, res, userId) => {
  const document = await findReadyDocument(req.body.documentId, userId);
  const summary = await geminiService.generateSummary(await loadDocumentText(document._id));

  res.status(201).json({
    success: true,
    data: { documentId: document._id, title: document.title, summary },
    message: "Summary generated successfully",
  });
});

// @desc    Stream a document summary (SSE)
// @route   POST /api/ai/stream-summary
// @access  Private
export const streamDocumentSummary = authed(async (req, res, userId) => {
  const document = await findReadyDocument(req.body.documentId, userId);
  await streamSummary(res, "streamDocumentSummary", () => loadDocumentText(document._id));
});

// @desc    Generate executive summary for an entire workspace
// @route   POST /api/ai/workspace-summary
// @access  Private
export const workspaceGenerateSummary = authed(async (req, res, userId) => {
  const workspace = await findWorkspace(req.body.workspaceId, userId);
  const summary = await geminiService.generateSummary(
    await loadWorkspaceText(workspace.documents, userId)
  );
  const summaryGeneratedAt = await saveWorkspaceSummary(workspace._id, userId, summary);

  res.status(201).json({
    success: true,
    data: { workspaceId: workspace._id, title: workspace.title, summary, summaryGeneratedAt },
    message: "Workspace summary generated successfully",
  });
});

// @desc    Stream a workspace summary and save it when complete (SSE)
// @route   POST /api/ai/workspace-stream-summary
// @access  Private
export const streamWorkspaceSummary = authed(async (req, res, userId) => {
  const workspace = await findWorkspace(req.body.workspaceId, userId);
  await streamSummary(
    res,
    "streamWorkspaceSummary",
    () => loadWorkspaceText(workspace.documents, userId),
    (summary) => saveWorkspaceSummary(workspace._id, userId, summary)
  );
});

const findConceptChunks = (documentId: Types.ObjectId, userId: Types.ObjectId, concept: string) =>
  searchSimilarChunks({ userId, documentId, query: concept, limit: EXPLAIN_CHUNKS });

const joinChunks = (chunks: { content: string }[]): string =>
  chunks.map((chunk) => chunk.content).join("\n\n");

const requireConcept = (concept: unknown): string => {
  if (!concept) throw new HttpError(400, "Please provide a concept");
  return String(concept);
};

// @desc    Explain concept from a document
// @route   POST /api/ai/explain-concept
// @access  Private
export const explainConcept = authed(async (req, res, userId) => {
  const concept = requireConcept(req.body.concept);
  const document = await findReadyDocument(req.body.documentId, userId);
  const chunks = await findConceptChunks(document._id, userId, concept);
  const explanation = await geminiService.explainConcept(concept, joinChunks(chunks));

  res.status(201).json({
    success: true,
    data: {
      concept,
      explanation,
      relevantChunks: chunks.map((chunk) => chunk.chunkIndex),
    },
    message: "Explanation generated successfully",
  });
});

// @desc    Stream a concept explanation (SSE)
// @route   POST /api/ai/stream-explain
// @access  Private
export const streamExplainConcept = authed(async (req, res, userId) => {
  const concept = requireConcept(req.body.concept);
  const document = await findReadyDocument(req.body.documentId, userId);

  await runSse(res, "streamExplainConcept", async (stream) => {
    stream.status("searching");
    const chunks = await findConceptChunks(document._id, userId, concept);
    stream.status("reading");
    stream.citations(buildCitations(chunks).sort((a, b) => a.pageNumber - b.pageNumber));

    const explanation = await geminiService.streamExplanation(concept, joinChunks(chunks), {
      onChunk: stream.text,
      signal: stream.signal,
    });
    if (!explanation.trim() && !stream.signal.aborted) {
      throw new Error("Failed to explain concept");
    }
    stream.done();
  });
});
