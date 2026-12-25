import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Folder, Pencil, Trash2 } from 'lucide-react';
import { timeAgo } from '../../lib/format';
import type { IWorkspaceItem } from '../../types/models';
import { preloadOnIntent } from '../layout/preloadOnIntent';

const ACTION = 'relative z-10 grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition-colors duration-200';
const MAX_SHEETS = 5;

interface WorkspaceCardProps {
  workspace: IWorkspaceItem;
  onEdit?: (workspace: IWorkspaceItem) => void;
  onDelete?: (workspace: IWorkspaceItem) => void;
  index?: number;
}

const WorkspaceCard: React.FC<WorkspaceCardProps> = ({ workspace, onEdit, onDelete, index = 0 }) => {
  const path = `/workspaces/${workspace._id}`;
  const count = workspace.documents?.length ?? 0;
  const color = workspace.color || '#10B981';

  return (
    <article
      className='rise app-panel app-panel-hover group relative flex flex-col overflow-hidden p-5'
      style={{ '--i': index } as React.CSSProperties}
      {...preloadOnIntent(path)}
    >
      <span className='absolute inset-x-0 top-0 h-1.5' style={{ backgroundColor: color }} aria-hidden='true' />
      <div className='mb-4 mt-1 flex items-start justify-between gap-3'>
        <span
          className='grid h-12 w-12 place-items-center rounded-xl transition-[rotate] duration-300 ease-out-soft group-hover:-rotate-6'
          style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, white)`, color: `color-mix(in srgb, ${color} 75%, black)` }}
        >
          <Folder className='h-6 w-6' strokeWidth={2} aria-hidden='true' />
        </span>
        <div className='-mr-1 -mt-1 flex'>
          {onEdit && (
            <button type='button' onClick={() => onEdit(workspace)} aria-label={`Edit ${workspace.title}`} className={`${ACTION} hover:bg-emerald-50 hover:text-emerald-800`}>
              <Pencil className='h-4 w-4' aria-hidden='true' />
            </button>
          )}
          {onDelete && (
            <button type='button' onClick={() => onDelete(workspace)} aria-label={`Delete ${workspace.title}`} className={`${ACTION} hover:bg-rose-50 hover:text-rose-700`}>
              <Trash2 className='h-4 w-4' aria-hidden='true' />
            </button>
          )}
        </div>
      </div>

      <h3 className='line-clamp-1 text-lg font-bold text-slate-950 wrap-anywhere'>
        <Link to={path} className='after:absolute after:inset-0 after:rounded-2xl'>{workspace.title}</Link>
      </h3>
      <p className='mt-1 line-clamp-2 min-h-10 text-sm text-slate-600'>{workspace.description || 'No description added.'}</p>

      <div className='mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600'>
        <span className='flex items-center gap-2'>
          {/* One sheet per document, so fuller workspaces look fuller. */}
          <span className='flex' aria-hidden='true'>
            {Array.from({ length: Math.min(count, MAX_SHEETS) }, (_, sheet) => (
              <span key={sheet} className='-mr-2 grid h-6 w-6 place-items-center rounded-md border border-slate-200 bg-white text-doc'>
                <FileText className='h-3.5 w-3.5' />
              </span>
            ))}
          </span>
          <span className={count ? 'pl-2' : ''}>{count} {count === 1 ? 'document' : 'documents'}</span>
        </span>
        <span className='flex items-center gap-1'>
          {timeAgo(workspace.updatedAt)}
          <ArrowRight className='h-3.5 w-3.5 transition-[translate] duration-300 ease-out-soft group-hover:translate-x-1' aria-hidden='true' />
        </span>
      </div>
    </article>
  );
};

export default WorkspaceCard;
