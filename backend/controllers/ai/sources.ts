import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import Document from "../../models/Document.js";
import Workspace from "../../models/Workspace.js";
import { HttpError } from "../../utils/httpError.js";
import { sampleDocuments } from "../../utils/textSampler.js";

type AuthedHandler = (req: Request, res: Response, userId: Types.ObjectId) => Promise<unknown>;

/** Wraps a handler with the auth guard and forwards its errors to errorHandler. */
export const authed =
  (handler: AuthedHandler) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }
    try {
      await handler(req, res, req.user._id);
    } catch (error) {
      next(error);
    }
  };

export const clampInt = (value: unknown, fallback: number, min: number, max: number): number => {
  const parsed = Number.parseInt(String(value), 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
};

/** Finds a processed document the user owns, without its text. */
export const findReadyDocument = async (
  documentId: unknown,
  userId: Types.ObjectId,
  fields = "title"
) => {
  if (!documentId) throw new HttpError(400, "Please provide documentID");

  const document = await Document.findOne({ _id: String(documentId), userId, status: "Ready" })
    .select(fields)
    .lean();
  if (!document) throw new HttpError(404, "Document not found or not ready.");
  return document;
};

export const loadDocumentText = async (documentId: Types.ObjectId): Promise<string> => {
  const document = await Document.findById(documentId).select("extractedText").lean();
  const text = document?.extractedText ?? "";
  if (!text.trim()) throw new HttpError(400, "This document has no readable text.");
  return text;
};

export const findWorkspace = async (workspaceId: unknown, userId: Types.ObjectId) => {
  if (!workspaceId) throw new HttpError(400, "Please provide workspaceId");

  const workspace = await Workspace.findOne({ _id: String(workspaceId), userId })
    .select("title documents")
    .lean();
  if (!workspace) throw new HttpError(404, "Workspace not found.");
  return workspace;
};

/** Ids of the workspace documents that have searchable content. */
export const findReadyDocumentIds = async (
  documentIds: Types.ObjectId[],
  userId: Types.ObjectId
): Promise<Types.ObjectId[]> => {
  const documents = await Document.find({
    _id: { $in: documentIds },
    userId,
    status: "Ready",
    $or: [{ totalChunks: { $gt: 0 } }, { extractedText: { $regex: /\S/ } }],
  })
    .select("_id")
    .lean();
  return documents.map((document) => document._id);
};

/** Text of all ready workspace documents, each with an even share of the prompt budget. */
export const loadWorkspaceText = async (
  documentIds: Types.ObjectId[],
  userId: Types.ObjectId
): Promise<string> => {
  const documents = await Document.find({ _id: { $in: documentIds }, userId, status: "Ready" })
    .select("title extractedText")
    .lean();

  // $in returns documents in any order; keep the workspace's own
  const byId = new Map(documents.map((document) => [String(document._id), document]));
  const sources = documentIds
    .map((id) => byId.get(String(id)))
    .filter((document) => document?.extractedText?.trim())
    .map((document) => ({ title: document!.title, text: document!.extractedText }));

  if (sources.length === 0) throw new HttpError(400, "No ready documents in this workspace.");
  return sampleDocuments(sources);
};
