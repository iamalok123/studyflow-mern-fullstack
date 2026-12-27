import type { IDashboard } from '../../types/models';

export interface ActivityItem {
  id: string;
  kind: 'document' | 'quiz';
  title: string;
  at: string;
  path: string;
  /** A quiz that was generated but not taken yet. */
  isOpenQuiz: boolean;
}

/** Documents and quizzes in one list, latest first. */
export const toActivity = (recent: IDashboard['recentActivity'] | undefined): ActivityItem[] => [
  ...(recent?.documents ?? []).map((item): ActivityItem => ({
    id: item._id,
    kind: 'document',
    title: item.title,
    at: item.lastAccessed,
    path: `/documents/${item._id}`,
    isOpenQuiz: false,
  })),
  ...(recent?.quizzes ?? []).map((item): ActivityItem => ({
    id: item._id,
    kind: 'quiz',
    title: item.title,
    at: item.completedAt || item.createdAt,
    path: item.completedAt ? `/quizzes/${item._id}/results` : `/quizzes/${item._id}`,
    isOpenQuiz: !item.completedAt,
  })),
].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

export const hasMastery = ({ overview }: IDashboard) => overview.totalFlashcards > 0 || overview.completedQuizzes > 0;

export interface StreakSummary {
  current: number;
  best: number;
  week: { date: string; studied: boolean }[];
  studiedToday: boolean;
}

/** Streak facts for the dashboard, from consecutive days of activity that end today. */
export const streakSummary = (activity: { date: string; count: number }[], current: number): StreakSummary => {
  let best = current;
  let run = 0;
  for (const day of activity) {
    run = day.count > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return {
    current,
    best,
    week: activity.slice(-7).map((day) => ({ date: day.date, studied: day.count > 0 })),
    studiedToday: (activity.at(-1)?.count ?? 0) > 0,
  };
};
