import React, { lazy, Suspense } from 'react';
import { BrainCircuit, RefreshCw } from 'lucide-react';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import Spinner from '../common/Spinner';
import { Skeleton } from '../ui/Skeleton';
import type { IMindmap } from '../../types/models';

const MindmapCanvas = lazy(() => import('./MindmapCanvas'));

interface MindmapPanelProps {
  title: string;
  description: string;
  mindmap: IMindmap | null | undefined;
  isLoading?: boolean;
  isGenerating: boolean;
  error?: string;
  /** Why generating isn't possible yet. */
  blockedReason?: string;
  onGenerate: () => void;
}

const CanvasSkeleton = () => <Skeleton className="h-[70dvh] max-h-200 min-h-104 w-full rounded-none" />;

/** The mindmap tab for both documents and workspaces. */
const MindmapPanel: React.FC<MindmapPanelProps> = ({
  title, description, mindmap, isLoading = false, isGenerating, error, blockedReason, onGenerate,
}) => {
  const renderBody = () => {
    if (isGenerating) {
      return (
        <div role="status" className="flex min-h-80 flex-col items-center justify-center gap-4 p-6 text-center">
          <Spinner inline size="lg" />
          <p className="text-shimmer text-sm font-bold">Finding the main ideas and how they connect</p>
        </div>
      );
    }
    if (isLoading) return <CanvasSkeleton />;
    if (error && !mindmap) {
      return (
        <div role="alert" className="p-8 text-center">
          <p className="text-sm font-semibold text-rose-800">{error}</p>
          <Button variant="secondary" onClick={onGenerate} className="mt-4">Try again</Button>
        </div>
      );
    }
    if (!mindmap) {
      return (
        <div className="p-4 sm:p-6">
          <EmptyState
            title="No mindmap yet"
            description={blockedReason ?? 'See the main ideas and how they connect, on one screen.'}
            icon={BrainCircuit}
            buttonText={blockedReason ? undefined : 'Generate Mindmap'}
            onActionClick={onGenerate}
          />
        </div>
      );
    }
    if (!mindmap.children?.length) {
      return <p className="p-8 text-center text-sm font-medium text-slate-600">This mindmap is too simple to draw.</p>;
    }
    return <Suspense fallback={<CanvasSkeleton />}><MindmapCanvas mindmap={mindmap} /></Suspense>;
  };

  return (
    <section className="app-panel overflow-hidden" aria-label={title}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-base font-extrabold text-foreground">{title}</h3>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
        {mindmap && !isGenerating && (
          <Button variant="secondary" size="sm" onClick={onGenerate} disabled={Boolean(blockedReason)}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Regenerate
          </Button>
        )}
      </header>
      {renderBody()}
    </section>
  );
};

export default MindmapPanel;
