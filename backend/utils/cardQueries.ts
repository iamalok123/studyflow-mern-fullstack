import { PipelineStage, Types } from "mongoose";

/** SM-2 interval (days) from which a card counts as mastered. */
export const MASTERED_INTERVAL_DAYS = 21;
export const MAX_DUE_CARDS = 50;

/**
 * Aggregation conditions for one card, addressed by its path ("$cards" after an
 * $unwind, "$$card" inside $filter). A card that was never scheduled is due,
 * matching isCardDue in sm2.ts. Missing numbers compare lower than any number,
 * so cards that predate a field count as not reviewed / not mastered.
 */
export const cardConditions = (card: string, now: Date) => ({
  reviewed: { $gt: [`${card}.reviewCount`, 0] },
  starred: { $eq: [`${card}.isStarred`, true] },
  mastered: { $gte: [`${card}.interval`, MASTERED_INTERVAL_DAYS] },
  due: { $lte: [{ $ifNull: [`${card}.nextReviewDate`, new Date(0)] }, now] },
});

export const buildDeckSummaryPipeline = (userId: Types.ObjectId, now: Date): PipelineStage[] => {
  const cards = { $ifNull: ["$cards", []] };
  const conditions = cardConditions("$$card", now);
  const countWhere = (cond: object) => ({
    $size: { $filter: { input: cards, as: "card", cond } },
  });

  return [
    { $match: { userId } },
    { $sort: { createdAt: -1 } },
    {
      $project: {
        title: 1,
        documentId: 1,
        workspaceId: 1,
        createdAt: 1,
        cardCount: { $size: cards },
        reviewedCount: countWhere(conditions.reviewed),
        starredCount: countWhere(conditions.starred),
        masteredCount: countWhere(conditions.mastered),
        dueCount: countWhere(conditions.due),
      },
    },
  ];
};

/** Overdue cards first (oldest due date first), then cards that were never scheduled. */
export const buildDueReviewPipeline = (userId: Types.ObjectId, now: Date): PipelineStage[] => [
  { $match: { userId } },
  { $project: { title: 1, documentId: 1, workspaceId: 1, cards: 1 } },
  { $unwind: "$cards" },
  { $match: { $expr: cardConditions("$cards", now).due } },
  {
    $facet: {
      cards: [
        {
          $addFields: {
            // An ascending sort alone would put null dates first
            neverScheduled: {
              $cond: [{ $eq: [{ $ifNull: ["$cards.nextReviewDate", null] }, null] }, 1, 0],
            },
          },
        },
        { $sort: { neverScheduled: 1, "cards.nextReviewDate": 1, "cards._id": 1 } },
        { $limit: MAX_DUE_CARDS },
      ],
      total: [{ $count: "count" }],
    },
  },
];

const DEFAULT_SET_TITLE = "Flashcard Set";

// Rows come from the pipelines above, with documentId/workspaceId populated.
export const toDeckSummary = (row: any) => {
  const { title, documentId, workspaceId, ...rest } = row;
  return {
    ...rest,
    title: title || documentId?.title || workspaceId?.title || DEFAULT_SET_TITLE,
    documentId: documentId ?? null,
    workspaceId: workspaceId ?? null,
  };
};

export const toDueCard = (row: any) => ({
  _id: row.cards._id,
  setId: row._id,
  setTitle: row.documentId?.title || row.workspaceId?.title || row.title || DEFAULT_SET_TITLE,
  question: row.cards.question,
  answer: row.cards.answer,
  difficulty: row.cards.difficulty ?? "Medium",
  isStarred: row.cards.isStarred ?? false,
  reviewCount: row.cards.reviewCount ?? 0,
  repetition: row.cards.repetition ?? 0,
  interval: row.cards.interval ?? 0,
  easeFactor: row.cards.easeFactor ?? 2.5,
  nextReviewDate: row.cards.nextReviewDate ?? null,
});
