import React, { lazy, Suspense } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BrainCircuit, FileText, HelpCircle, Layers, MessageSquare, Sparkles } from 'lucide-react';
import { ActionsSkeleton, ListSkeleton, PanelSkeleton } from '../../components/ai/TabSkeletons';
import EmptyState from '../../components/common/EmptyState';
import Tabs, { Tab } from '../../components/common/Tabs';
import { Skeleton } from '../../components/ui/Skeleton';
import { useTabParam } from '../../components/workspace-detail/useTabParam';
import { errorMessage, formatDate, formatFileSize } from '../../lib/format';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import type { IDocumentItem } from '../../types/models';

const loaders = {
  content: () => import('../../components/documents/PdfViewer'),
  chat: () => import('../../components/chat/ChatInterface'),
  actions: () => import('../../components/ai/AIActions'),
  mindmap: () => import('../../components/mindmap/MindmapViewer'),
  study: () => import('../../components/study/StudyPanel'),
};
const PdfViewer = lazy(loaders.content);
const ChatInterface = lazy(loaders.chat);
const AIActions = lazy(loaders.actions);
const MindmapViewer = lazy(loaders.mindmap);
const StudyPanel = lazy(loaders.study);

const TAB_NAMES = ['content', 'chat', 'actions', 'mindmap', 'flashcards', 'quizzes'] as const;

const STATUS_STYLES = {
  Ready: 'bg-emerald-50 text-emerald-800',
  Processing: 'bg-amber-50 text-amber-800',
  Failed: 'bg-rose-50 text-rose-800',
};

const DocumentFacts = ({ document }: { document: IDocumentItem }) => (
  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-slate-600">
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLES[document.status] ?? STATUS_STYLES.Processing}`}>
      {document.status}
    </span>
    {document.fileSize > 0 && <span>{formatFileSize(document.fileSize)}</span>}
    {document.uploadDate && <span>Added {formatDate(document.uploadDate)}</span>}
  </div>
);

const DocumentDetailPage: React.FC = () => {
  const { id = '' } = useParams();
  const { key: visitKey } = useLocation();
  const { activeTab, setActiveTab, params } = useTabParam(TAB_NAMES);
  const { data: document, error, isLoading, refresh } = useResource(queries.document(id));
  const { data: decks } = useResource(queries.documentDecks(id));
  const { data: quizzes } = useResource(queries.documentQuizzes(id));

  const backLink = (
    <Link to="/documents" className="mb-3 inline-flex min-h-8 items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Documents
    </Link>
  );

  if (error && !document) {
    return (
      <div className="app-page">
        {backLink}
        <EmptyState
          title="This document couldn't be opened"
          description={errorMessage(error, 'Check your connection and try again.')}
          buttonText="Try again"
          onActionClick={refresh}
        />
      </div>
    );
  }

  const tabs: Tab[] = [
    {
      name: 'content',
      label: 'Content',
      icon: FileText,
      preload: loaders.content,
      content: (
        <div className="app-panel overflow-hidden">
          {document ? (
            <Suspense fallback={<PanelSkeleton />}>
              <PdfViewer key={document.filePath} url={document.filePath} page={Number(params.get('page')) || undefined} jumpKey={visitKey} />
            </Suspense>
          ) : (
            <PanelSkeleton />
          )}
        </div>
      ),
    },
    {
      name: 'chat',
      label: 'Chat',
      icon: MessageSquare,
      preload: loaders.chat,
      content: <Suspense fallback={<PanelSkeleton />}><ChatInterface /></Suspense>,
    },
    {
      name: 'actions',
      label: 'AI Actions',
      icon: Sparkles,
      preload: loaders.actions,
      content: <Suspense fallback={<ActionsSkeleton />}><AIActions key={id} /></Suspense>,
    },
    {
      name: 'mindmap',
      label: 'Mindmap',
      icon: BrainCircuit,
      preload: loaders.mindmap,
      content: (
        <Suspense fallback={<PanelSkeleton />}>
          {document ? <MindmapViewer key={id} documentId={id} initialMindmap={document.mindmap} /> : <PanelSkeleton />}
        </Suspense>
      ),
    },
    {
      name: 'flashcards',
      label: 'Flashcards',
      icon: Layers,
      count: decks?.length,
      preload: loaders.study,
      content: <Suspense fallback={<ListSkeleton />}><StudyPanel kind="flashcards" scope="document" id={id} /></Suspense>,
    },
    {
      name: 'quizzes',
      label: 'Quizzes',
      icon: HelpCircle,
      count: quizzes?.length,
      preload: loaders.study,
      content: <Suspense fallback={<ListSkeleton />}><StudyPanel kind="quizzes" scope="document" id={id} /></Suspense>,
    },
  ];

  return (
    <div className="app-page">
      {backLink}
      <div className="mb-5">
        {document ? (
          <>
            <h1 className="text-2xl font-black tracking-tight text-balance text-slate-950 wrap-anywhere sm:text-3xl">{document.title}</h1>
            <DocumentFacts document={document} />
          </>
        ) : (
          <div role="status" aria-label={isLoading ? 'Loading document' : undefined}>
            <Skeleton className="h-9 w-72 max-w-full" />
            <Skeleton className="mt-2 h-5 w-52" />
          </div>
        )}
      </div>
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
};

export default DocumentDetailPage;
