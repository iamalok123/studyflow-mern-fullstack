import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Folder, Pencil, Trash2 } from 'lucide-react';
import ConfirmDialog from '../common/ConfirmDialog';
import CreateWorkspaceModal, { WorkspaceFormData } from '../workspaces/CreateWorkspaceModal';
import workspaceService from '../../services/workspaceService';
import { errorMessage } from '../../lib/format';
import { invalidate } from '../../lib/resource';
import type { IWorkspaceItem } from '../../types/models';

const ACTION = 'press grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition-colors';

const WorkspaceHeader: React.FC<{ workspace: IWorkspaceItem }> = ({ workspace }) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const color = workspace.color || '#10B981';

  const handleUpdate = async (formData: WorkspaceFormData) => {
    await workspaceService.updateWorkspace(workspace._id, formData);
    toast.success('Workspace updated');
    invalidate(`workspace:${workspace._id}`, 'workspaces', 'flashcards', 'quizzes');
  };

  const handleDelete = async () => {
    setIsConfirming(false);
    setDeleting(true);
    try {
      await workspaceService.deleteWorkspace(workspace._id);
      toast.success('Workspace deleted');
      navigate('/workspaces', { replace: true });
      invalidate('workspaces', 'dashboard', 'flashcards', 'quizzes', 'review');
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to delete workspace'));
      setDeleting(false);
    }
  };

  return (
    <header className="flex items-start gap-4">
      <span
        className="pop grid h-14 w-14 shrink-0 place-items-center rounded-2xl"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, white)`, color: `color-mix(in srgb, ${color} 75%, black)` }}
      >
        <Folder className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance text-foreground wrap-anywhere sm:text-3xl">{workspace.title}</h1>
        {workspace.description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">{workspace.description}</p>}
      </div>
      <div className="flex shrink-0">
        <button type="button" onClick={() => setIsEditing(true)} aria-label="Edit workspace" title="Edit workspace" className={`${ACTION} hover:bg-emerald-50 hover:text-emerald-800`}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => setIsConfirming(true)} disabled={deleting} aria-label="Delete workspace" title="Delete workspace" className={`${ACTION} hover:bg-rose-50 hover:text-rose-700`}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <CreateWorkspaceModal isOpen={isEditing} onClose={() => setIsEditing(false)} onSubmit={handleUpdate} initialData={workspace} />
      <ConfirmDialog isOpen={isConfirming} onClose={() => setIsConfirming(false)} onConfirm={handleDelete} title="Delete this workspace?" confirmText="Delete">
        <strong className="text-foreground">{workspace.title}</strong> and its shared chat, summary, flashcards and quizzes will be deleted. Your documents stay in your library.
      </ConfirmDialog>
    </header>
  );
};

export default WorkspaceHeader;
