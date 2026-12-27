/** Aggregation row grouped by UTC day; `_id` is null where the grouped date is not set. */
export interface DayRow {
  _id: string | null;
  count: number;
}

export interface FlashcardDayRow extends DayRow {
  reviewed: number;
  starred: number;
  due: number;
  mastered: number;
}

export interface QuizDayRow extends DayRow {
  scoreSum: number;
}

export interface FocusDayRow extends DayRow {
  minutes: number;
}

export const ACTIVITY_DAYS = 365;

export const toUtcDay = (date: Date): string => date.toISOString().slice(0, 10);

/** The last `count` UTC days including the reference day, oldest first. */
export const lastUtcDays = (count: number, referenceDate: Date = new Date()): string[] =>
  Array.from({ length: count }, (_, index) => {
    const day = new Date(referenceDate);
    day.setUTCDate(day.getUTCDate() - (count - 1 - index));
    return toUtcDay(day);
  });

/**
 * Calculates continuous study streak in days.
 * If the user has studied today, the streak counts today and consecutive past days.
 * If the user has NOT studied yet today, but studied yesterday, the streak is kept active
 * and counts yesterday and consecutive past days (preserving the streak before today's first session).
 * If the user did not study today or yesterday, streak is 0.
 */
export const calculateStudyStreak = (
  activityDates: Set<string>,
  referenceDate: Date = new Date()
): number => {
  const cursor = new Date(referenceDate);
  if (!activityDates.has(toUtcDay(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let streak = 0;
  while (activityDates.has(toUtcDay(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
};

/** Total activity per UTC day over the user's whole history. */
export const countByDay = (...sources: DayRow[][]): Map<string, number> => {
  const totals = new Map<string, number>();
  for (const row of sources.flat()) {
    if (row._id) totals.set(row._id, (totals.get(row._id) ?? 0) + row.count);
  }
  return totals;
};

export const buildActivity = (dayCounts: Map<string, number>, referenceDate: Date = new Date()) =>
  lastUtcDays(ACTIVITY_DAYS, referenceDate).map((date) => ({
    date,
    count: dayCounts.get(date) ?? 0,
  }));

const sum = <T>(rows: T[], pick: (row: T) => number): number =>
  rows.reduce((total, row) => total + pick(row), 0);

export const summarizeFlashcards = (rows: FlashcardDayRow[]) => ({
  totalFlashcards: sum(rows, (row) => row.count),
  reviewedFlashcards: sum(rows, (row) => row.reviewed),
  starredFlashcards: sum(rows, (row) => row.starred),
  dueFlashcards: sum(rows, (row) => row.due),
  masteredFlashcards: sum(rows, (row) => row.mastered),
});

export const summarizeQuizzes = (rows: QuizDayRow[]) => {
  const completed = rows.filter((row) => row._id !== null);
  const completedQuizzes = sum(completed, (row) => row.count);
  return {
    totalQuizzes: sum(rows, (row) => row.count),
    completedQuizzes,
    averageScore:
      completedQuizzes > 0
        ? Math.round(sum(completed, (row) => row.scoreSum) / completedQuizzes)
        : 0,
  };
};

export const summarizeFocus = (rows: FocusDayRow[], referenceDate: Date = new Date()) => {
  const week = new Set(lastUtcDays(7, referenceDate));
  const today = toUtcDay(referenceDate);
  return {
    todayMinutes: sum(rows.filter((row) => row._id === today), (row) => row.minutes),
    weekMinutes: sum(rows.filter((row) => row._id !== null && week.has(row._id)), (row) => row.minutes),
  };
};
