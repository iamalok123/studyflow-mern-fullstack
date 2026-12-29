import React from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, FileText, Layers, Trash2 } from 'lucide-react';
import { formatDate, formatFileSize, timeAgo } from '../../lib/format';
import type { IDocumentItem } from '../../types/models';
import { preloadOnIntent } from '../layout/preloadOnIntent';

const STATUS_STYLES = {
  Ready: 'bg-emerald-50 text-emerald-800',
  Processing: 'bg-amber-50 text-amber-800',
  Failed: 'bg-rose-50 text-rose-800',
};

interface DocumentCardProps {
  document: IDocumentItem & { flashcardCount?: number; quizCount?: number };
  onDelete: (document: IDocumentItem) => void;
  index?: number;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ document, onDelete, index = 0 }) => {
  const path = `/documents/${document._id}`;
  const { flashcardCount, quizCount } = document;

  return (
    <article
      className='rise app-panel app-panel-hover group relative flex flex-col p-5'
      style={{ '--i': index } as React.CSSProperties}
      {...preloadOnIntent(path)}
    >
      <div className='mb-4 flex items-start justify-between gap-3'>
        <span className='grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800 transition-[rotate] duration-300 ease-out-soft group-hover:-rotate-6'>
          <FileText className='h-6 w-6' strokeWidth={2} aria-hidden='true' />
        </span>
        <button
          type='button'
          onClick={() => onDelete(document)}
          aria-label={`Delete ${document.title}`}
          className='relative z-10 -mr-1 -mt-1 grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition-colors duration-200 hover:bg-rose-50 hover:text-rose-700'
        >
          <Trash2 className='h-4 w-4' strokeWidth={2} aria-hidden='true' />
        </button>
      </div>

      <h3 className='line-clamp-2 min-h-12 text-base font-bold leading-6 text-foreground wrap-anywhere'>
        {/* The link covers the whole card, so the card stays one target for mouse and keyboard. */}
        <Link to={path} className='after:absolute after:inset-0 after:rounded-2xl'>{document.title}</Link>
      </h3>

      <div className='mt-3 flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-slate-600'>
        <span className={`rounded-full px-2.5 py-1 font-bold ${STATUS_STYLES[document.status] ?? 'bg-slate-100 text-slate-700'}`}>{document.status ?? 'Ready'}</span>
        <div role='group' aria-label='Study material' className='flex items-center divide-x divide-foreground/10 rounded-lg border border-foreground/10 bg-foreground/5 py-1 tabular-nums'>
          <span className={`flex items-center gap-1.5 px-2.5 ${flashcardCount ? 'text-foreground' : 'text-muted-foreground'}`} title='Flashcard sets'>
            <Layers className='h-3.5 w-3.5 text-indigo-600' strokeWidth={2.25} aria-hidden='true' /> {flashcardCount ?? 0} <span className='sr-only'>flashcard sets</span>
          </span>
          <span className={`flex items-center gap-1.5 px-2.5 ${quizCount ? 'text-foreground' : 'text-muted-foreground'}`} title='Quizzes'>
            <BrainCircuit className='h-3.5 w-3.5 text-amber-600' strokeWidth={2.25} aria-hidden='true' /> {quizCount ?? 0} <span className='sr-only'>quizzes</span>
          </span>
        </div>
        <span>{formatFileSize(document.fileSize)}</span>
      </div>

      <p className='mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600'>
        {document.lastAccessed ? `Opened ${timeAgo(document.lastAccessed)}` : `Uploaded ${formatDate(document.createdAt ?? document.uploadDate)}`}
      </p>
    </article>
  );
};

export default DocumentCard;
