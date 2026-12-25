import { afterEach, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";
import Document from "../models/Document.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import Workspace from "../models/Workspace.js";
import { getAllFlashcardSets, getDueFlashcards } from "../controllers/flashcardController.js";
import { getAllQuizzes } from "../controllers/quizController.js";
import { getDocument, getDocuments } from "../controllers/documentController.js";
import flashcardRoutes from "../routes/flashcardRoutes.js";
import { fakeCollection } from "./helpers/fakeCollection.js";
import { mockJsonResponse } from "./helpers/mockHttp.js";

const userId = new Types.ObjectId();
const documentId = new Types.ObjectId();
const workspaceId = new Types.ObjectId();
const daysFromNow = (days: number) => new Date(Date.now() + days * 86400000);

const call = async (handler: any, req: object = {}) => {
  const res = mockJsonResponse();
  const next = vi.fn();
  await handler({ user: { _id: userId }, query: {}, params: {}, ...req }, res, next);
  expect(next).not.toHaveBeenCalled();
  return res.json.mock.calls[0][0];
};

const fakeSources = () => {
  fakeCollection(Workspace, [{ _id: workspaceId, userId, title: "Finals" }]);
  return fakeCollection(Document, [
    { _id: documentId, userId, title: "Biology", uploadDate: new Date(), extractedText: "x", chunks: [], mindmap: {} },
  ]);
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/flashcards?view=summary", () => {
  it("returns counts without cards, newest first, with a title fallback", async () => {
    fakeSources();
    fakeCollection(Flashcard, [
      {
        _id: new Types.ObjectId(),
        userId,
        documentId,
        workspaceId: null,
        title: "",
        createdAt: daysFromNow(-2),
        cards: [
          { reviewCount: 3, isStarred: true, interval: 30, nextReviewDate: daysFromNow(10) },
          { reviewCount: 1, isStarred: false, interval: 1, nextReviewDate: daysFromNow(-1) },
          { nextReviewDate: null },
        ],
      },
      { _id: new Types.ObjectId(), userId, documentId: null, workspaceId, title: "Finals - Workspace Set", createdAt: daysFromNow(-1), cards: [] },
      { _id: new Types.ObjectId(), userId, documentId: new Types.ObjectId(), createdAt: daysFromNow(-3) },
    ]);

    const { data } = await call(getAllFlashcardSets, { query: { view: "summary" } });

    expect(data.map((deck: any) => deck.title)).toEqual(["Finals - Workspace Set", "Biology", "Flashcard Set"]);
    expect(data[1]).toMatchObject({
      documentId: { _id: documentId, title: "Biology" },
      workspaceId: null,
      cardCount: 3,
      reviewedCount: 2,
      starredCount: 1,
      masteredCount: 1,
      dueCount: 2,
    });
    expect(data[0]).toMatchObject({ documentId: null, workspaceId: { title: "Finals" }, cardCount: 0 });
    expect(data[2]).toMatchObject({ documentId: null, cardCount: 0, dueCount: 0 }); // its document was deleted
    expect(data.some((deck: any) => "cards" in deck)).toBe(false);
  });

  it("still returns full sets without the query parameter", async () => {
    fakeSources();
    fakeCollection(Flashcard, [
      { _id: new Types.ObjectId(), userId, documentId, title: "", createdAt: new Date(), cards: [{ question: "Q", answer: "A" }] },
    ]);
    const { data } = await call(getAllFlashcardSets);
    expect(data[0]).toMatchObject({ dueCount: 1, cards: [{ question: "Q" }], documentId: { title: "Biology" } });
  });
});

describe("GET /api/flashcards/due", () => {
  it("orders overdue cards by due date, puts unscheduled cards last and skips future ones", async () => {
    fakeSources();
    const card = (question: string, nextReviewDate?: Date | null) => ({
      _id: new Types.ObjectId(), question, answer: "A", nextReviewDate,
    });
    fakeCollection(Flashcard, [
      { _id: new Types.ObjectId(), userId, documentId, title: "own title", cards: [card("new", null), card("1 day late", daysFromNow(-1)), card("future", daysFromNow(2))] },
      { _id: new Types.ObjectId(), userId, workspaceId, title: "own title", cards: [card("5 days late", daysFromNow(-5)), card("field missing")] },
    ]);

    const { data } = await call(getDueFlashcards);

    expect(data.totalDue).toBe(4);
    expect(data.cards.map((c: any) => c.question)).toEqual(["5 days late", "1 day late", "new", "field missing"]);
    expect(data.cards.map((c: any) => c.setTitle)).toEqual(["Finals", "Biology", "Biology", "Finals"]);
    expect(data.cards[3]).toMatchObject({ difficulty: "Medium", isStarred: false, reviewCount: 0, repetition: 0, interval: 0, easeFactor: 2.5, nextReviewDate: null });
  });

  it("returns at most 50 cards but the full total, and an empty result when nothing is due", async () => {
    fakeSources();
    const cards = Array.from({ length: 60 }, (_, i) => ({ _id: new Types.ObjectId(), question: `${i}`, answer: "A" }));
    fakeCollection(Flashcard, [{ _id: new Types.ObjectId(), userId, cards }]);
    const { data } = await call(getDueFlashcards);
    expect(data.cards).toHaveLength(50);
    expect(data.totalDue).toBe(60);
    expect(data.cards[0].setTitle).toBe("Flashcard Set");

    vi.restoreAllMocks();
    fakeCollection(Flashcard, []);
    expect((await call(getDueFlashcards)).data).toEqual({ cards: [], totalDue: 0 });
  });

  it("is registered before /:documentId", () => {
    const paths = (flashcardRoutes as any).stack.map((layer: any) => layer.route?.path);
    expect(paths.indexOf("/due")).toBeGreaterThan(-1);
    expect(paths.indexOf("/due")).toBeLessThan(paths.indexOf("/:documentId"));
  });
});

describe("GET /api/quizzes?view=summary", () => {
  it("does not load questions or answers", async () => {
    fakeSources();
    fakeCollection(Quiz, [
      { _id: new Types.ObjectId(), userId, documentId, title: "Quiz", questions: [{}], userAnswers: [{}], score: 80, totalQuestions: 1, completedAt: null, createdAt: new Date() },
    ]);
    const { data } = await call(getAllQuizzes, { query: { view: "summary" } });
    expect(data[0]).toMatchObject({ title: "Quiz", score: 80, totalQuestions: 1, completedAt: null, documentId: { title: "Biology" } });
    expect(data[0]).not.toHaveProperty("questions");
    expect(data[0]).not.toHaveProperty("userAnswers");
  });
});

describe("Documents", () => {
  it("lists documents with counts and without heavy fields", async () => {
    fakeSources();
    fakeCollection(Flashcard, [{ userId, documentId }, { userId, documentId }, { userId, documentId: null }]);
    fakeCollection(Quiz, []);
    const { data } = await call(getDocuments);
    expect(data).toHaveLength(1);
    expect(data[0]).toMatchObject({ title: "Biology", flashcardCount: 2, quizCount: 0 });
    for (const field of ["extractedText", "chunks", "mindmap"]) expect(data[0]).not.toHaveProperty(field);
  });

  it("returns one document without its text and updates lastAccessed in place", async () => {
    const documents = fakeSources();
    fakeCollection(Flashcard, [{ userId, documentId }]);
    fakeCollection(Quiz, [{ userId, documentId }]);
    const { data } = await call(getDocument, { params: { id: String(documentId) } });

    expect(data).toMatchObject({ title: "Biology", flashcardCount: 1, quizCount: 1, lastAccessed: expect.any(Date) });
    expect(data).not.toHaveProperty("extractedText");
    expect(data).not.toHaveProperty("chunks");
    expect(documents.findOne.mock.calls[0][1]).toMatchObject({ projection: { extractedText: 0, chunks: 0 } });
    const [filter, update] = documents.updateOne.mock.calls[0];
    expect(filter).toEqual({ _id: documentId, userId });
    expect(update).toMatchObject({ $set: { lastAccessed: data.lastAccessed } });
  });
});
