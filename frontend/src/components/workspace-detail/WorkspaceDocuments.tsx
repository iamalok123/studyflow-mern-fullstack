import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FilePlus, FileText, X } from 'lucide-react';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import workspaceService from '../../services/workspaceService';
import { errorMessage, formatFileSize } from '../../lib/format';
import { queries } from '../../lib/queries';
import { invalidate, mutate } from '../../lib/resource';
import type { IDocumentItem, IWorkspaceItem } from '../../types/models';
import { preloadOnIntent } from '../layout/preloadOnIntent';

interface WorkspaceDocumentsProps {
  workspaceId: string;
  documents: IDocumentItem[];
  onAdd: () => void;
}

const WorkspaceDocuments: React.FC<WorkspaceDocumentsProps> = ({ workspaceId, documents, onAdd }) => {
  const [removing, setRemoving] = useState<string | null>(null);

  const handleRemove = async (target: IDocumentItem) => {
    setRemoving(target._id);
    try {
      await workspaceService.removeDocumentFromWorkspace(workspaceId, target._id);
      mutate<IWorkspaceItem>(queries.workspace(workspaceId).key, (current) => ({
        ...current,
        documents: (current.documents as IDocumentItem[]).filter((item) => item._id !== target._id),
      }));
      invalidate(`workspace:${workspaceId}`, 'workspaces');
      toast.success(`Removed "${target.title}". It's still in your library.`);
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to remove document'));
    } finally {
      setRemoving(null);
    }
  };

  if (!documents.length) {
    return (
      <EmptyState
        title="No documents here yet"
        description="Add PDFs to ask questions across all of them and build shared study material."
        icon={FilePlus}
        buttonText="Add Documents"
        onActionClick={onAdd}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">Documents</h3>
          <p className="text-sm text-slate-600">Chat, summary and quizzes draw on all of these</p>
        </div>
        <Button onClick={onAdd}>
          <FilePlus className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
          Add Documents
        </Button>
      </div>
      <ul className="app-panel divide-y divide-slate-100 overflow-hidden">
        {documents.map((item, index) => (
          <li
            key={item._id}
            className={`rise group relative flex items-center gap-4 px-4 py-3.5 transition-[background-color,opacity] hover:bg-emerald-50/50 sm:px-5 ${removing === item._id ? 'opacity-40' : ''}`}
            style={{ '--i': index } as React.CSSProperties}
            {...preloadOnIntent(`/documents/${item._id}`)}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <Link to={`/documents/${item._id}`} className="block truncate text-base font-bold text-foreground after:absolute after:inset-0">
                {item.title}
              </Link>
              <p className="truncate text-xs font-medium text-slate-600">
                {[item.fileName, item.fileSize > 0 && formatFileSize(item.fileSize)].filter(Boolean).join(', ')}
              </p>
            </div>
            {item.status !== 'Ready' && (
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${item.status === 'Failed' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-800'}`}>
                {item.status}
              </span>
            )}
            <button
              type="button"
              onClick={() => handleRemove(item)}
              disabled={removing !== null}
              aria-label={`Remove ${item.title} from this workspace`}
              title="Remove from workspace"
              className="press relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WorkspaceDocuments;
