import React, { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { useAuth } from './context/useAuth'
import { pages } from './lib/routes'
import PageErrorBoundary from './components/layout/PageErrorBoundary'
import ScrollManager from './components/ScrollManager'

const Home = lazy(() => import('./pages/Home/Home'));
const LoginPage = lazy(() => import('./pages/Auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage'));
const TermsPage = lazy(() => import('./pages/Legal/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/Legal/PrivacyPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProtectedRoute = lazy(() => import('./pages/Auth/ProtectedRoute'));

const DashboardPage = lazy(pages.dashboard);
const WorkspaceListPage = lazy(pages.workspaces);
const WorkspaceDetailPage = lazy(pages.workspace);
const DocumentListPage = lazy(pages.documents);
const DocumentDetailPage = lazy(pages.document);
const ReviewPage = lazy(pages.review);
const FlashcardListPage = lazy(pages.flashcards);
const FlashcardPage = lazy(pages.deck);
const QuizListPage = lazy(pages.quizzes);
const QuizTakePage = lazy(pages.quiz);
const QuizResultPage = lazy(pages.quizResult);
const ProfilePage = lazy(pages.profile);

const Blank = <div className='app-bg min-h-screen' role='status' aria-label='Loading' />;

const App = () => {
  const { loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return Blank;

  // Signed-in pages load inside AppLayout's own Suspense; this one only covers the first visit and public pages.
  // A failed public page must not blank the app. Signed-in pages share one key so the shell stays mounted.
  const boundaryKey = ['/', '/login', '/register', '/terms', '/privacy'].includes(pathname) ? pathname : 'app';

  return (
    <PageErrorBoundary key={boundaryKey}>
    <ScrollManager />
    <Suspense fallback={Blank}>
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/workspaces" element={<WorkspaceListPage />} />
          <Route path="/workspaces/:id" element={<WorkspaceDetailPage />} />
          <Route path="/documents" element={<DocumentListPage />} />
          <Route path="/documents/:id" element={<DocumentDetailPage />} />
          <Route path="/flashcards" element={<FlashcardListPage />} />
          <Route path="/flashcards/set/:setId" element={<FlashcardPage />} />
          <Route path="/documents/:id/flashcards" element={<FlashcardPage />} />
          <Route path="/quizzes" element={<QuizListPage />} />
          <Route path="/quizzes/:quizId" element={<QuizTakePage />} />
          <Route path="/quizzes/:quizId/results" element={<QuizResultPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
    </PageErrorBoundary>
  )
}

export default App
