import { Types } from "mongoose";
import Document from "../../models/Document.js";
import Flashcard from "../../models/Flashcard.js";
import Quiz from "../../models/Quiz.js";
import Workspace from "../../models/Workspace.js";
import * as geminiService from "../../utils/geminiService.js";
import { HttpError } from "../../utils/httpError.js";
import {
  authed,
  clampInt,
  findReadyDocument,
  findWorkspace,
  loadDocumentText,
  loadWorkspaceText,
} from "./sources.js";

const MAX_QUIZ_TITLE = 120; // maxlength in the Quiz schema

const itemCount = (value: unknown): number => clampInt(value, 5, 5, 20);

/** What the generated material belongs to: a document or a workspace. */
type Owner = { userId: Types.ObjectId } & (
  | { documentId: Types.ObjectId }
  | { workspaceId: Types.ObjectId; title?: string }
);

const createFlashcardSet = async (owner: Owner, text: string, count: number) => {
  const cards = await geminiService.generateFlashcards(text, count);
  if (!cards.length) {
    throw new HttpError(422, "AI could not generate valid flashcards. Please try a different source or count.");
  }
  return Flashcard.create({ ...owner, cards });
};

const createQuiz = async (owner: Owner, title: string, text: string, count: number) => {
  const questions = await geminiService.generateQuiz(text, count);
  if (!questions.length) {
    throw new HttpError(422, "AI could not generate a valid quiz. Please try a different source or question count.");
  }
  return Quiz.create({
    ...owner,
    title: title.slice(0, MAX_QUIZ_TITLE),
    questions,
    totalQuestions: questions.length,
  });
};

const createMindmap = async (text: string) => {
  const mindmap = await geminiService.generateMindmap(text);
  if (!mindmap) {
    throw new HttpError(422, "AI could not generate a valid mindmap. Please try again.");
  }
  return { ...mindmap, generatedAt: new Date(), schemaVersion: 1 };
};

// @desc    Generate flashcards from document
// @route   POST /api/ai/generate-flashcards
// @access  Private
export const generateFlashcards = authed(async (req, res, userId) => {
  const document = await findReadyDocument(req.body.documentId, userId);
  const text = await loadDocumentText(document._id);
  const flashcardSet = await createFlashcardSet(
    { userId, documentId: document._id },
    text,
    itemCount(req.body.count)
  );

  res.status(201).json({
    success: true,
    data: flashcardSet,
    message: "Flashcards generated successfully",
  });
});

// @desc    Generate workspace flashcards drawing from all files
// @route   POST /api/ai/workspace-flashcards
// @access  Private
export const workspaceGenerateFlashcards = authed(async (req, res, userId) => {
  const workspace = await findWorkspace(req.body.workspaceId, userId);
  const text = await loadWorkspaceText(workspace.documents, userId);
  const flashcardSet = await createFlashcardSet(
    { userId, workspaceId: workspace._id, title: `${workspace.title} - Workspace Set` },
    text,
    itemCount(req.body.count)
  );

  res.status(201).json({
    success: true,
    data: flashcardSet,
    message: "Workspace flashcards generated successfully",
  });
});

// @desc    Generate quiz from document
// @route   POST /api/ai/generate-quiz
// @access  Private
export const generateQuiz = authed(async (req, res, userId) => {
  const document = await findReadyDocument(req.body.documentId, userId);
  const text = await loadDocumentText(document._id);
  const quiz = await createQuiz(
    { userId, documentId: document._id },
    req.body.title || `${document.title} - Quiz`,
    text,
    itemCount(req.body.numQuestions)
  );

  res.status(201).json({ success: true, data: quiz, message: "Quiz generated successfully" });
});

// @desc    Generate workspace quiz drawing from all files
// @route   POST /api/ai/workspace-quiz
// @access  Private
export const workspaceGenerateQuiz = authed(async (req, res, userId) => {
  const workspace = await findWorkspace(req.body.workspaceId, userId);
  const text = await loadWorkspaceText(workspace.documents, userId);
  const quiz = await createQuiz(
    { userId, workspaceId: workspace._id },
    req.body.title || `${workspace.title} - Workspace Quiz`,
    text,
    itemCount(req.body.numQuestions)
  );

  res.status(201).json({
    success: true,
    data: quiz,
    message: "Workspace quiz generated successfully",
  });
});

// @desc    Generate mindmap from document
// @route   POST /api/ai/generate-mindmap
// @access  Private
export const generateMindmap = authed(async (req, res, userId) => {
  const document = await findReadyDocument(req.body.documentId, userId);
  const mindmap = await createMindmap(await loadDocumentText(document._id));
  await Document.updateOne(
    { _id: document._id, userId },
    { $set: { mindmap } },
    { runValidators: true }
  );

  res.status(201).json({
    success: true,
    data: { documentId: document._id, title: document.title, mindmap },
    message: "Mindmap generated successfully",
  });
});

// @desc    Generate cross-document mindmap for a workspace
// @route   POST /api/ai/workspace-mindmap
// @access  Private
export const workspaceGenerateMindmap = authed(async (req, res, userId) => {
  const workspace = await findWorkspace(req.body.workspaceId, userId);
  const mindmap = await createMindmap(await loadWorkspaceText(workspace.documents, userId));
  await Workspace.updateOne(
    { _id: workspace._id, userId },
    { $set: { mindmap } },
    { runValidators: true }
  );

  res.status(201).json({
    success: true,
    data: { workspaceId: workspace._id, title: workspace.title, mindmap },
    message: "Workspace mindmap generated successfully",
  });
});

// @desc    Get saved mindmap for a document
// @route   GET /api/ai/mindmap/:documentId
// @access  Private
export const getMindmap = authed(async (req, res, userId) => {
  const document = await findReadyDocument(req.params.documentId, userId, "title mindmap");

  res.status(200).json({
    success: true,
    data: {
      documentId: document._id,
      title: document.title,
      mindmap: document.mindmap || null,
    },
    message: document.mindmap
      ? "Mindmap retrieved successfully"
      : "No mindmap found for this document",
  });
});

// @desc    Get saved workspace mindmap
// @route   GET /api/ai/workspace-mindmap/:workspaceId
// @access  Private
export const getWorkspaceMindmap = authed(async (req, res, userId) => {
  const workspace = await Workspace.findOne({ _id: String(req.params.workspaceId), userId })
    .select("title mindmap summary summaryGeneratedAt")
    .lean();
  if (!workspace) throw new HttpError(404, "Workspace not found");

  res.status(200).json({
    success: true,
    data: {
      workspaceId: workspace._id,
      title: workspace.title,
      mindmap: workspace.mindmap || null,
      summary: workspace.summary || "",
      summaryGeneratedAt: workspace.summaryGeneratedAt || null,
    },
  });
});
