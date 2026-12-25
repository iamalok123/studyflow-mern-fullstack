import React, { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, BrainCircuit, FileText, Files, HelpCircle, Layers, MessageSquare } from 'lucide-react';
import { ListSkeleton, PanelSkeleton } from '../../components/ai/TabSkeletons';
import LoadError from '../../components/common/LoadError';
import Tabs, { Tab } from '../../components/common/Tabs';
import { Skeleton } from '../../components/ui/Skeleton';
import WorkspaceDocuments from '../../components/workspace-detail/WorkspaceDocuments';
import WorkspaceGlance from '../../components/workspace-detail/WorkspaceGlance';
import WorkspaceHeader from '../../components/workspace-detail/WorkspaceHeader';
import { useTabParam } from '../../components/workspace-detail/useTabParam';
import AddDocumentsModal from '../../components/workspaces/AddDocumentsModal';
import workspaceService from '../../services/workspaceService';
import { queries } from '../../lib/queries';
import { invalidate, useResource } from '../../lib/resource';
import type { IDocumentItem } from '../../types/models';

const loaders = {
  chat: () => import('../../components/workspaces/WorkspaceChatInterface'),
  summary: () => import('../../components/workspace-detail/WorkspaceSummary'),
  mindmap: () => import('../../components/workspace-detail/WorkspaceMindmap'),
  study: () => import('../../components/study/StudyPanel'),
};
const WorkspaceChatInterface = lazy(loaders.chat);
const WorkspaceSummary = lazy(loaders.summary);
const WorkspaceMindmap = lazy(loaders.mindmap);
const StudyPanel = lazy(loaders.study);

const TAB_NAMES = ['documents', 'chat', 'summary', 'mindmap', 'flashcards', 'quizzes'] as const;
const NO_DOCUMENTS = 'Add a document to this workspace first.';

const WorkspaceDetailPage: React.FC = () => {
  const { id = '' } = useParams();
  const { activeTab, setActiveTab } = useTabParam(TAB_NAMES);
  const { data: workspace, error, refresh } = useResource(queries.workspace(id));
  const { data: decks } = useResource(queries.workspaceDecks(id));
  const { data: quizzes } = useResource(queries.workspaceQuizzes(id));
  const [isAdding, setIsAdding] = useState(false);

  const backLink = (
    <Link to="/workspaces" className="mb-3 inline-flex min-h-8 items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Workspaces
    </Link>
  );

  if (!workspace) {
    return (
      <div className="app-page">
        {backLink}
        {error ? (
          <LoadError title="This workspace couldn't be opened" error={error} onRetry={refresh} />
        ) : (
          <div role="status" aria-label="Loading workspace" className="space-y-6">
            <div className="flex gap-4">
              <Skeleton className="h-14 w-14 rounded-2xl" />
              <Skeleton className="h-9 w-72 max-w-full" />
            </div>
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-12 rounded-2xl" />
            <ListSkeleton />
          </div>
        )}
      </div>
    );
  }

  const documents = workspace.documents as IDocumentItem[];
  const blockedReason = documents.length ? undefined : NO_DOCUMENTS;

  const handleAddDocuments = async (documentIds: string[]) => {
    await workspaceService.addDocumentsToWorkspace(id, documentIds);
    toast.success(documentIds.length === 1 ? 'Document added' : `${documentIds.length} documents added`);
    invalidate(`workspace:${id}`, 'workspaces', 'documents', 'dashboard');
  };

  const tabs: Tab[] = [
    {
      name: 'documents',
      label: 'Documents',
      icon: Files,
      count: documents.length,
      content: <WorkspaceDocuments workspaceId={id} documents={documents} onAdd={() => setIsAdding(true)} />,
    },
    {
      name: 'chat',
      label: 'AI Chat',
      icon: MessageSquare,
      preload: loaders.chat,
      content: <Suspense fallback={<PanelSkeleton />}><WorkspaceChatInterface workspaceId={id} workspaceTitle={workspace.title} /></Suspense>,
    },
    {
      name: 'summary',
      label: 'Summary',
      icon: FileText,
      preload: loaders.summary,
      content: <Suspense fallback={<PanelSkeleton />}><WorkspaceSummary key={id} workspace={workspace} blockedReason={blockedReason} /></Suspense>,
    },
    {
      name: 'mindmap',
      label: 'Mindmap',
      icon: BrainCircuit,
      preload: loaders.mindmap,
      content: <Suspense fallback={<PanelSkeleton />}><WorkspaceMindmap key={id} workspace={workspace} blockedReason={blockedReason} /></Suspense>,
    },
    {
      name: 'flashcards',
      label: 'Flashcards',
      icon: Layers,
      count: decks?.length,
      preload: loaders.study,
      content: <Suspense fallback={<ListSkeleton />}><StudyPanel kind="flashcards" scope="workspace" id={id} blockedReason={blockedReason} /></Suspense>,
    },
    {
      name: 'quizzes',
      label: 'Quizzes',
      icon: HelpCircle,
      count: quizzes?.length,
      preload: loaders.study,
      content: <Suspense fallback={<ListSkeleton />}><StudyPanel kind="quizzes" scope="workspace" id={id} blockedReason={blockedReason} /></Suspense>,
    },
  ];

  return (
    <div className="app-page">
      {backLink}
      <div className="mb-6 space-y-6">
        <WorkspaceHeader workspace={workspace} />
        {/* The chat needs the height, so its message box stays on screen. */}
        {activeTab !== 'chat' && <WorkspaceGlance workspace={workspace} decks={decks} quizzes={quizzes} onOpen={setActiveTab} />}
      </div>
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      <AddDocumentsModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onAdd={handleAddDocuments}
        workspaceId={id}
        existingDocIds={documents.map((item) => item._id)}
      />
    </div>
  );
};

export default WorkspaceDetailPage;
