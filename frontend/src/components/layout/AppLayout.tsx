import React, { lazy, ReactNode, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageSkeleton } from '../ui/Skeleton';
import Header from './Header';
import PageErrorBoundary from './PageErrorBoundary';
import { DesktopSidebar, MobileDrawer } from './Sidebar';
import { hasOpenDialog } from './useDialogFocus';

const loadPalette = () => import('../command/CommandPalette');
const preloadPalette = () => {
  loadPalette().catch(() => {});
};
const CommandPalette = lazy(loadPalette);
const COLLAPSED_KEY = 'studyflow:sidebar-collapsed';

const AppLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1');

  const toggleCollapsed = () => {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1');
    setCollapsed(!collapsed);
  };

  useLayoutEffect(() => {
    if (main.current) main.current.scrollTop = 0;
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      setIsPaletteOpen((open) => !open && !hasOpenDialog());
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className='flex h-dvh bg-background text-foreground'>
      <a href='#main' className='sr-only z-50 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3'>
        Skip to content
      </a>
      <DesktopSidebar collapsed={collapsed} onToggle={toggleCollapsed} />
      <MobileDrawer isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <div className='flex min-w-0 flex-1 flex-col'>
        <Header onOpenMenu={() => setIsMenuOpen(true)} onOpenSearch={() => setIsPaletteOpen(true)} onSearchIntent={preloadPalette} />
        <main id='main' ref={main} tabIndex={-1} className='flex-1 overflow-x-hidden overflow-y-auto p-4 outline-none sm:p-6 lg:p-8'>
          <PageErrorBoundary key={pathname}>
            <Suspense fallback={<PageSkeleton />}>
              <div className='page-enter min-h-full'>{children}</div>
            </Suspense>
          </PageErrorBoundary>
        </main>
      </div>
      {isPaletteOpen && (
        <PageErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <CommandPalette onClose={() => setIsPaletteOpen(false)} />
          </Suspense>
        </PageErrorBoundary>
      )}
    </div>
  );
};

export default AppLayout;
