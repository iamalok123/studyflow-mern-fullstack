import type { Query } from './resource';
import documentService from '../services/documentService';
import flashcardService from '../services/flashcardService';
import progressService from '../services/progressService';
import quizService from '../services/quizService';
import workspaceService from '../services/workspaceService';
import type { IDashboard, IDeckSummary, IDueReview, IDocumentItem, IQuizSummary, IWorkspaceItem } from '../types/models';

/** Every cached read in the app. Keys nest with ":" so `invalidate('flashcards')` also covers `flashcards:doc:1`. */
export const queries = {
  dashboard: (): Query<IDashboard> => ({
    key: 'dashboard',
    fetch: async () => (await progressService.getDashboardData()).data,
  }),
  documents: (): Query<IDocumentItem[]> => ({
    key: 'documents',
    fetch: async () => (await documentService.getDocuments()) ?? [],
  }),
  document: (id: string): Query<IDocumentItem> => ({
    key: `document:${id}`,
    fetch: async () => (await documentService.getDocumentById(id)).data,
  }),
  workspaces: (): Query<IWorkspaceItem[]> => ({
    key: 'workspaces',
    fetch: async () => (await workspaceService.getWorkspaces()) ?? [],
  }),
  workspace: (id: string): Query<IWorkspaceItem> => ({
    key: `workspace:${id}`,
    fetch: () => workspaceService.getWorkspaceById(id),
  }),
  decks: (): Query<IDeckSummary[]> => ({
    key: 'flashcards',
    fetch: async () => (await flashcardService.getFlashcardSummaries()).data ?? [],
  }),
  documentDecks: (id: string): Query<any[]> => ({
    key: `flashcards:doc:${id}`,
    fetch: async () => (await flashcardService.getFlashcardsForDocument(id)).data ?? [],
  }),
  workspaceDecks: (id: string): Query<any[]> => ({
    key: `flashcards:ws:${id}`,
    fetch: async () => (await flashcardService.getFlashcardsForWorkspace(id)).data ?? [],
  }),
  quizzes: (): Query<IQuizSummary[]> => ({
    key: 'quizzes',
    fetch: async () => (await quizService.getQuizSummaries()).data ?? [],
  }),
  documentQuizzes: (id: string): Query<any[]> => ({
    key: `quizzes:doc:${id}`,
    fetch: async () => (await quizService.getQuizzesForDocument(id)).data ?? [],
  }),
  workspaceQuizzes: (id: string): Query<any[]> => ({
    key: `quizzes:ws:${id}`,
    fetch: async () => (await quizService.getQuizzesForWorkspace(id)).data ?? [],
  }),
  review: (): Query<IDueReview> => ({
    key: 'review',
    fetch: async () => (await flashcardService.getDueCards()).data,
  }),
};
