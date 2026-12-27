import React, { Component, ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import Button from '../common/Button';

interface Props {
  children: ReactNode;
  /** Shown instead of the full-page message, for optional parts of the shell. */
  fallback?: ReactNode;
}

interface State {
  error: Error | null;
}

// What browsers and Vite say when a page's file is gone, which is normal right after a new deploy.
const isMissingChunk = (error: Error) =>
  /dynamically imported module|importing a module script|unable to preload css|loading chunk/i.test(error.message);

class PageErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    const outdated = isMissingChunk(error);
    return (
      <div role='alert' className='app-page grid min-h-[60vh] place-items-center'>
        <div className='app-panel max-w-md p-8 text-center'>
          <h1 className='text-xl font-bold text-foreground'>{outdated ? 'This page could not be loaded' : 'Something went wrong on this page'}</h1>
          <p className='mb-6 mt-2 text-sm leading-relaxed text-slate-600'>
            {outdated
              ? 'StudyFlow may have been updated, or your connection dropped. Reload to get the latest version.'
              : 'Your study material is safe. Try again, or pick another page from the menu.'}
          </p>
          {/* React remembers a failed import, so only a real reload can fetch the page again. */}
          <Button onClick={() => (outdated ? window.location.reload() : this.setState({ error: null }))}>
            <RotateCcw className='h-4 w-4' aria-hidden='true' />
            {outdated ? 'Reload' : 'Try again'}
          </Button>
        </div>
      </div>
    );
  }
}

export default PageErrorBoundary;
