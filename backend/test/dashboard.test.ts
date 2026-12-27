import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";
import { validationResult } from "express-validator";
import Document from "../models/Document.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import StudySession from "../models/StudySession.js";
import { createStudySession, getDashboard } from "../controllers/progressController.js";
import { sessionValidation } from "../routes/progressRoutes.js";
import {
  buildActivity,
  calculateStudyStreak,
  countByDay,
  lastUtcDays,
  summarizeFocus,
  summarizeQuizzes,
} from "../utils/dashboardStats.js";
import { fakeCollection } from "./helpers/fakeCollection.js";
import { mockJsonResponse } from "./helpers/mockHttp.js";

const NOW = new Date("2026-03-10T09:00:00.000Z");

describe("Dashboard statistics", () => {
  it("lists UTC days oldest first across a month boundary", () => {
    expect(lastUtcDays(3, new Date("2026-03-01T23:59:00.000Z"))).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
    ]);
  });

  it("merges sources per day, ignores undated rows and zero-fills a year of days", () => {
    const counts = countByDay(
      [{ _id: "2026-03-10", count: 2 }, { _id: null, count: 99 }],
      [{ _id: "2026-03-10", count: 1 }, { _id: "2020-01-01", count: 5 }]
    );
    const activity = buildActivity(counts, NOW);

    expect(activity).toHaveLength(365);
    expect(activity[364]).toEqual({ date: "2026-03-10", count: 3 });
    expect(activity.slice(0, 364).every((day) => day.count === 0)).toBe(true);
  });

  it("counts streaks longer than the activity window", () => {
    expect(calculateStudyStreak(new Set(lastUtcDays(400, NOW)), NOW)).toBe(400);
  });

  it("averages scores over completed quizzes only", () => {
    expect(
      summarizeQuizzes([
        { _id: null, count: 3, scoreSum: 0 },
        { _id: "2026-03-01", count: 2, scoreSum: 170 },
        { _id: "2026-03-02", count: 1, scoreSum: 75 },
      ])
    ).toEqual({ totalQuizzes: 6, completedQuizzes: 3, averageScore: 82 });
    expect(summarizeQuizzes([]).averageScore).toBe(0);
  });

  it("counts focus minutes for today and the last 7 days inclusive", () => {
    expect(
      summarizeFocus(
        [
          { _id: "2026-03-10", count: 1, minutes: 25 },
          { _id: "2026-03-04", count: 1, minutes: 50 },
          { _id: "2026-03-03", count: 1, minutes: 100 },
        ],
        NOW
      )
    ).toEqual({ todayMinutes: 25, weekMinutes: 75 });
  });
});

describe("getDashboard", () => {
  const userId = new Types.ObjectId();
  const documentId = new Types.ObjectId();
  const day = (iso: string) => new Date(`${iso}T08:00:00.000Z`);

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("computes every field from the collections", async () => {
    fakeCollection(Document, [
      { _id: documentId, userId, title: "Biology", status: "Ready", lastAccessed: day("2026-03-08") },
      { _id: new Types.ObjectId(), userId: new Types.ObjectId(), lastAccessed: day("2026-03-10") },
    ]);
    fakeCollection(Flashcard, [
      {
        _id: new Types.ObjectId(),
        userId,
        cards: [
          { reviewCount: 2, isStarred: true, interval: 21, nextReviewDate: day("2026-03-30"), lastReviewed: day("2026-03-09") },
          { reviewCount: 1, isStarred: false, interval: 1, nextReviewDate: day("2026-03-10"), lastReviewed: day("2026-03-09") },
          { reviewCount: 0, isStarred: false, interval: 0, nextReviewDate: null, lastReviewed: null },
          { question: "card saved before scheduling existed" },
        ],
      },
      { _id: new Types.ObjectId(), userId, cards: [] },
    ]);
    const quizzes = Array.from({ length: 13 }, (_, i) => ({
      _id: new Types.ObjectId(),
      userId,
      documentId,
      title: `Quiz ${i}`,
      score: 50,
      totalQuestions: 5,
      completedAt: day(`2026-02-${String(i + 10)}`),
      createdAt: day(`2026-02-${String(i + 10)}`),
    }));
    fakeCollection(Quiz, [
      ...quizzes,
      { _id: new Types.ObjectId(), userId, documentId, title: "Open", score: 0, completedAt: null, createdAt: day("2026-03-01") },
    ]);
    fakeCollection(StudySession, [
      { _id: new Types.ObjectId(), userId, durationMinutes: 25, completedAt: day("2026-03-10") },
      { _id: new Types.ObjectId(), userId, durationMinutes: 50, completedAt: day("2026-03-07") },
    ]);

    const res = mockJsonResponse();
    const next = vi.fn();
    await getDashboard({ user: { _id: userId } } as any, res, next);

    expect(next).not.toHaveBeenCalled();
    const { data } = res.json.mock.calls[0][0];
    expect(data.overview).toEqual({
      totalDocuments: 1,
      totalFlashcardSets: 2,
      totalFlashcards: 4,
      reviewedFlashcards: 2,
      starredFlashcards: 1,
      dueFlashcards: 3,
      masteredFlashcards: 1,
      totalQuizzes: 14,
      completedQuizzes: 13,
      averageScore: 50,
      studyStreak: 4, // 10th and 7th from focus sessions, 9th cards, 8th document
    });
    expect(data.activity.slice(-4).map((d: any) => d.count)).toEqual([1, 1, 2, 1]);
    expect(data.focus).toEqual({ todayMinutes: 25, weekMinutes: 75 });
    expect(data.scoreTrend.map((q: any) => q.title)).toEqual(quizzes.slice(1).map((q) => q.title));
    expect(data.recentActivity.documents[0].title).toBe("Biology");
    expect(data.recentActivity.quizzes[0]).toMatchObject({ title: "Open", documentId: { title: "Biology" } });
  });
});

describe("Study sessions", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const errorsFor = async (body: object) => {
    const req: any = { body };
    for (const chain of sessionValidation) await chain.run(req);
    return validationResult(req).array();
  };

  it("accepts whole minutes from 1 to 180 only", async () => {
    for (const durationMinutes of [1, 25, 180]) {
      expect(await errorsFor({ durationMinutes })).toHaveLength(0);
    }
    for (const durationMinutes of [0, 181, 2.5, "abc", null, undefined]) {
      expect((await errorsFor({ durationMinutes })).length).toBeGreaterThan(0);
    }
  });

  it("saves the session for the signed-in user and returns 201", async () => {
    const { insertOne } = fakeCollection(StudySession);
    const userId = new Types.ObjectId();
    const res = mockJsonResponse();
    await createStudySession(
      { user: { _id: userId }, body: { durationMinutes: 25, userId: "someone-else" } } as any,
      res,
      vi.fn()
    );

    expect(insertOne.mock.calls[0][0]).toMatchObject({ userId, durationMinutes: 25, completedAt: expect.any(Date) });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json.mock.calls[0][0]).toMatchObject({ success: true, data: { durationMinutes: 25 } });
  });
});
