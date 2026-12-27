import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import ProgressRing from '../ui/ProgressRing';
import { timeAgo } from '../../lib/format';
import { deckStats } from '../../lib/study';
import { preloadRoute } from '../../lib/routes';

interface FlashcardSetCardProps {
  flashcardSet: any;
  onDelete?: (flashcardSet: any) => void;
  context?: string;
}

const FlashcardSetCard: React.FC<FlashcardSetCardProps> = ({ flashcardSet, onDelete, context = 'sidebar' }) => {
  const title = flashcardSet?.documentId?.title || flashcardSet?.workspaceId?.title || flashcardSet?.title || 'Flashcard Set';
  const { total, reviewed, due, percent } = deckStats(flashcardSet);
  const path = `/flashcards/set/${flashcardSet._id}`;

  return (
    <article className="group app-panel app-panel-hover relative flex flex-col gap-5 p-5" onPointerEnter={() => preloadRoute(path)}>
      <div className="flex items-start gap-4">
        <ProgressRing value={percent} label={`${title} reviewed`} size={60} stroke={6} color="var(--color-card)">
          <span className="text-xs font-bold text-slate-900 tabular-nums">{percent}%</span>
        </ProgressRing>
        <div className="min-w-0 flex-1 pr-7">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
            {/* The stretched link makes the whole card one click target. */}
            <Link to={path} state={{ from: context }} className="after:absolute after:inset-0 after:rounded-2xl">
              {title}
            </Link>
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-500">Created {timeAgo(flashcardSet.createdAt)}</p>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 text-xs font-bold">
        <span className="text-slate-600">
          {reviewed} of {total} reviewed
        </span>
        {due > 0 ? (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900">{due} due</span>
        ) : (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">Up to date</span>
        )}
      </div>
      {onDelete && (
        <button
          type="button"
          aria-label={`Delete ${title}`}
          onClick={() => onDelete(flashcardSet)}
          className="press absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </article>
  );
};

export default FlashcardSetCard;
