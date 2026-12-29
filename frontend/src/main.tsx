import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppRouter from './components/AppRouter'
import { AuthProvider } from './context/AuthContext.jsx'
import { Toaster } from 'react-hot-toast'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { pages, preloadRoute } from './lib/routes'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { warmApi } from './lib/warmup'

if (localStorage.getItem('token')) {
  // Fetch the shell, the page and its data together instead of one after another.
  import('./pages/Auth/ProtectedRoute').catch(() => {});
  preloadRoute(window.location.pathname);

  // Once the first page has settled, have the other main pages ready.
  const preloadPages = () => {
    for (const page of [pages.dashboard, pages.documents, pages.workspaces, pages.review, pages.flashcards, pages.quizzes, pages.document]) {
      page().catch(() => {});
    }
    // Opening a document should not wait for the PDF reader's code.
    import('./components/documents/PdfViewer').catch(() => {});
  };
  window.addEventListener('load', () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(preloadPages, { timeout: 5000 });
    else setTimeout(preloadPages, 2000);
  });
} else {
  // Visitors are likely to sign in next: wake the API now so it is ready when they do.
  warmApi();
  // Have the sign-in pages ready so Log in and Get started open at once.
  const preloadAuth = () => {
    import('./pages/Auth/LoginPage').catch(() => {});
    import('./pages/Auth/RegisterPage').catch(() => {});
  };
  window.addEventListener('load', () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(preloadAuth, { timeout: 3000 });
    else setTimeout(preloadAuth, 1500);
  });
}

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const app = (
  <AppRouter>
    <ThemeProvider>
    <AuthProvider>
      <TooltipProvider delayDuration={250}>
        <Toaster position="top-right" toastOptions={{ duration: 3000, className: "!bg-card !text-foreground !border !border-border" }} />
        <App />
      </TooltipProvider>
    </AuthProvider>
    </ThemeProvider>
  </AppRouter>
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {googleClientId ? (
      <GoogleOAuthProvider clientId={googleClientId}>
        {app}
      </GoogleOAuthProvider>
    ) : app}
  </StrictMode >
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore registration errors so normal web app usage is unaffected.
    });
  });
}
