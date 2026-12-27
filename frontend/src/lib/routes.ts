import { prefetch } from './resource';

/** One loader per page: shared by React.lazy and by hover/idle preloading. */
export const pages = {
  dashboard: () => import('../pages/Dashboard/DashboardPage'),
  workspaces: () => import('../pages/Workspaces/WorkspaceListPage'),
  workspace: () => import('../pages/Workspaces/WorkspaceDetailPage'),
  documents: () => import('../pages/Documents/DocumentListPage'),
  document: () => import('../pages/Documents/DocumentDetailPage'),
  review: () => import('../pages/Review/ReviewPage'),
  flashcards: () => import('../pages/Flashcards/FlashcardListPage'),
  deck: () => import('../pages/Flashcards/FlashcardPage'),
  quizzes: () => import('../pages/Quizzes/QuizListPage'),
  quiz: () => import('../pages/Quizzes/QuizTakePage'),
  quizResult: () => import('../pages/Quizzes/QuizResultPage'),
  profile: () => import('../pages/Profile/ProfilePage'),
};

type Queries = typeof import('./queries').queries;

const TABLE: [RegExp, () => Promise<unknown>, ((q: Queries, id: string) => any)?][] = [
  [/^\/dashboard$/, pages.dashboard, (q) => q.dashboard()],
  [/^\/workspaces$/, pages.workspaces, (q) => q.workspaces()],
  [/^\/workspaces\/([^/]+)$/, pages.workspace, (q, id) => q.workspace(id)],
  [/^\/documents$/, pages.documents, (q) => q.documents()],
  [/^\/documents\/([^/]+)$/, () => Promise.all([pages.document(), import('../components/documents/PdfViewer')]), (q, id) => q.document(id)],
  [/^\/review$/, pages.review, (q) => q.review()],
  [/^\/flashcards$/, pages.flashcards, (q) => q.decks()],
  [/^\/flashcards\/set\/[^/]+$/, pages.deck],
  [/^\/quizzes$/, pages.quizzes, (q) => q.quizzes()],
  [/^\/quizzes\/[^/]+\/results$/, pages.quizResult],
  [/^\/quizzes\/[^/]+$/, pages.quiz],
  [/^\/profile$/, pages.profile],
];

/** Fetch a page's code and its data side by side, before React renders it. Safe to call repeatedly. */
export const preloadRoute = (pathname: string) => {
  for (const [pattern, loadPage, query] of TABLE) {
    const match = pattern.exec(pathname);
    if (!match) continue;
    loadPage().catch(() => {});
    if (query) {
      import('./queries').then(({ queries }) => prefetch(query(queries, match[1]))).catch(() => {});
    }
    return;
  }
};
