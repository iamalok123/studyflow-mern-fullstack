import { Request, Response, NextFunction } from "express";
import Document from "../models/Document.js";
import Flashcard from "../models/Flashcard.js";
import Quiz from "../models/Quiz.js";
import StudySession from "../models/StudySession.js";
import { cardConditions } from "../utils/cardQueries.js";
import {
  buildActivity,
  calculateStudyStreak,
  countByDay,
  summarizeFlashcards,
  summarizeFocus,
  summarizeQuizzes,
} from "../utils/dashboardStats.js";

export { calculateStudyStreak };

const SCORE_TREND_LENGTH = 12;

// Days are UTC (the operator's default time zone); a missing or null date gives null.
const utcDay = (field: string) => ({ $dateToString: { format: "%Y-%m-%d", date: field } });

const countIf = (condition: object) => ({ $sum: { $cond: [condition, 1, 0] } });

// @desc    Get user dashboard with progress statistics
// @route   GET /api/progress/dashboard
// @access  Private
export const getDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }

    const userId = req.user._id;
    const now = new Date();
    const card = cardConditions("$cards", now);

    const [
      totalFlashcardSets,
      flashcardDays,
      quizDays,
      documentDays,
      focusDays,
      latestScores,
      recentDocuments,
      recentQuizzes,
    ] = await Promise.all([
      Flashcard.countDocuments({ userId }),
      Flashcard.aggregate([
        { $match: { userId } },
        { $unwind: "$cards" },
        {
          $group: {
            _id: utcDay("$cards.lastReviewed"),
            count: { $sum: 1 },
            reviewed: countIf(card.reviewed),
            starred: countIf(card.starred),
            due: countIf(card.due),
            mastered: countIf(card.mastered),
          },
        },
      ]),
      Quiz.aggregate([
        { $match: { userId } },
        { $group: { _id: utcDay("$completedAt"), count: { $sum: 1 }, scoreSum: { $sum: "$score" } } },
      ]),
      Document.aggregate([
        { $match: { userId } },
        { $group: { _id: utcDay("$lastAccessed"), count: { $sum: 1 } } },
      ]),
      StudySession.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: utcDay("$completedAt"),
            count: { $sum: 1 },
            minutes: { $sum: "$durationMinutes" },
          },
        },
      ]),
      Quiz.find({ userId, completedAt: { $ne: null } })
        .sort({ completedAt: -1 })
        .limit(SCORE_TREND_LENGTH)
        .select("title score completedAt")
        .lean(),
      Document.find({ userId })
        .sort({ lastAccessed: -1 })
        .limit(5)
        .select("title fileName lastAccessed status")
        .lean(),
      Quiz.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("documentId", "title")
        .select("title score totalQuestions completedAt createdAt")
        .lean(),
    ]);

    const dayCounts = countByDay(flashcardDays, quizDays, documentDays, focusDays);

    res.json({
      success: true,
      data: {
        overview: {
          totalDocuments: documentDays.reduce((total, day) => total + day.count, 0),
          totalFlashcardSets,
          ...summarizeFlashcards(flashcardDays),
          ...summarizeQuizzes(quizDays),
          studyStreak: calculateStudyStreak(new Set(dayCounts.keys()), now),
        },
        activity: buildActivity(dayCounts, now),
        scoreTrend: latestScores.reverse(),
        focus: summarizeFocus(focusDays, now),
        recentActivity: {
          documents: recentDocuments,
          quizzes: recentQuizzes,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Record a completed focus session
// @route   POST /api/progress/sessions
// @access  Private
export const createStudySession = async (req: Request, res: Response, next: NextFunction): Promise<void | Response> => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "Unauthorized", statusCode: 401 });
    }

    const session = await StudySession.create({
      userId: req.user._id,
      durationMinutes: req.body.durationMinutes,
    });

    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};
