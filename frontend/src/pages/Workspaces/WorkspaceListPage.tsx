import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Folder, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ListToolbar from '../../components/common/ListToolbar';
import LoadError from '../../components/common/LoadError';
import PageHeader from '../../components/common/PageHeader';
import { optimisticRemove } from '../../components/common/optimisticRemove';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import CreateWorkspaceModal, { WorkspaceFormData } from '../../components/workspaces/CreateWorkspaceModal';
import WorkspaceCard from '../../components/workspaces/WorkspaceCard';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { invalidate, useResource } from '../../lib/resource';
import workspaceService from '../../services/workspaceService';
import type { IWorkspaceItem } from '../../types/models';

const time = (value?: string) => (value ? new Date(value).getTime() : 0);
const SORTS: Record<string, { label: string; compare: (a: IWorkspaceItem, b: IWorkspaceItem) => number }> = {
  updated: { label: 'Last updated', compare: (a, b) => time(b.updatedAt) - time(a.updatedAt) },
  title: { label: 'Title A to Z', compare: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }) },
  size: { label: 'Most documents', compare: (a, b) => (b.documents?.length ?? 0) - (a.documents?.length ?? 0) },
};
const sortOptions = Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));

const WorkspaceListPage = () => {
  const { data: workspaces = [], error, isLoading, refresh } = useResource(queries.workspaces());
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('updated');
  const [editing, setEditing] = useState<IWorkspaceItem | null>(null);
  const [toDelete, setToDelete] = useState<IWorkspaceItem | null>(null);

  // Kept in the URL so the dashboard and the command palette can open the dialog directly.
  const isCreating = params.has('new');
  const openCreate = () => setParams({ new: '1' }, { replace: true });
  const closeForm = () => {
    setEditing(null);
    if (isCreating) setParams({}, { replace: true });
  };

  const handleSubmit = async (formData: WorkspaceFormData) => {
    if (editing) {
      await workspaceService.updateWorkspace(editing._id, formData);
      toast.success('Workspace updated successfully');
      invalidate(`workspace:${editing._id}`);
    } else {
      await workspaceService.createWorkspace(formData);
      toast.success('Workspace created successfully');
    }
    invalidate('workspaces', 'dashboard');
  };

  const handleDelete = async () => {
    const target = toDelete;
    setToDelete(null);
    try {
      await optimisticRemove('workspaces', target, () => workspaceService.deleteWorkspace(target._id));
      toast.success(`Workspace "${target.title}" deleted`);
      invalidate('workspaces', `workspace:${target._id}`, 'dashboard', 'flashcards', 'quizzes', 'review');
    } catch (problem) {
      toast.error(errorMessage(problem, 'Failed to delete workspace'));
    }
  };

  const needle = query.trim().toLowerCase();
  const visible = workspaces
    .filter((item) => !needle || item.title.toLowerCase().includes(needle) || item.description?.toLowerCase().includes(needle))
    .sort(SORTS[sort].compare);
  const hasWorkspaces = workspaces.length > 0;

  return (
    <div className='app-page'>
      <PageHeader title='Workspaces' subtitle='Group related documents to chat across them and study them together'>
        <Button onClick={openCreate}>
          <Plus className='h-4 w-4' strokeWidth={2.5} aria-hidden='true' />
          New Workspace
        </Button>
      </PageHeader>

      {hasWorkspaces && (
        <ListToolbar query={query} onQueryChange={setQuery} placeholder='Search by title or description' sort={sort} onSortChange={setSort} sortOptions={sortOptions} />
      )}

      {isLoading && <CardGridSkeleton height='h-56' />}
      {error && !hasWorkspaces && <LoadError title='Unable to load your workspaces' error={error} onRetry={refresh} />}
      {!isLoading && !error && !hasWorkspaces && (
        <EmptyState
          icon={Folder}
          title='No Workspaces Created Yet'
          description='Create a workspace to group your course materials, exam notes or research papers together.'
          buttonText='Create First Workspace'
          onActionClick={openCreate}
        />
      )}
      {hasWorkspaces && (visible.length ? (
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {visible.map((item, index) => (
            <WorkspaceCard key={item._id} workspace={item} index={index} onEdit={setEditing} onDelete={setToDelete} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Folder} title='No matching workspaces' description={`Nothing matches "${query}".`} />
      ))}

      <CreateWorkspaceModal isOpen={isCreating || !!editing} onClose={closeForm} onSubmit={handleSubmit} initialData={editing} />

      <ConfirmDialog isOpen={!!toDelete} onClose={() => setToDelete(null)} onConfirm={handleDelete} title='Delete this workspace?' confirmText='Delete'>
        <strong className='text-foreground'>{toDelete?.title}</strong> and its shared chat, summary, flashcards and quizzes will be deleted. Your documents stay in your library.
      </ConfirmDialog>
    </div>
  );
};

export default WorkspaceListPage;
