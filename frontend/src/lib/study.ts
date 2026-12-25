export type Rating = 'again' | 'hard' | 'good' | 'easy';

/** Days until the next review. Mirrors calculateSM2 in backend/utils/sm2.ts, where only "again" shortens the interval. */
export const nextIntervalDays = (
  rating: Rating,
  card: { repetition?: number; interval?: number; easeFactor?: number }
): number => {
  const repetition = card.repetition ?? 0;
  if (rating === 'again' || repetition === 0) return 1;
  if (repetition === 1) return 6;
  return Math.max(1, Math.round((card.interval ?? 0) * (card.easeFactor || 2.5)));
};

export const isDue = (card: { nextReviewDate?: string | null }, now = Date.now()): boolean =>
  !card.nextReviewDate || new Date(card.nextReviewDate).getTime() <= now;

/** Deck counts, from the summary fields when present or from the cards themselves. */
export const deckStats = (deck: any) => {
  const cards: any[] = deck?.cards ?? [];
  const total: number = deck?.cardCount ?? cards.length;
  const reviewed: number = deck?.reviewedCount ?? cards.filter((card) => card.lastReviewed).length;
  const due: number = deck?.dueCount ?? cards.filter((card) => isDue(card)).length;
  return { total, reviewed, due, percent: total ? Math.round((reviewed / total) * 100) : 0 };
};

export const isQuizDone = (quiz: any): boolean => Boolean(quiz?.completedAt) || (quiz?.userAnswers?.length ?? 0) > 0;

/** True when a page-level shortcut should ignore this key press. */
export const isTypingOrModal = (event: KeyboardEvent): boolean => {
  const target = event.target as HTMLElement | null;
  return (
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '') ||
    Boolean(target?.isContentEditable) ||
    Boolean(document.querySelector('[aria-modal="true"]'))
  );
};
