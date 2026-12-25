import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, Play, Trash2 } from 'lucide-react';
import ProgressRing from '../ui/ProgressRing';
import { formatDate } from '../../lib/format';
import { isQuizDone } from '../../lib/study';
import { preloadRoute } from '../../lib/routes';

const QuizCard = ({ quiz, onDelete, context = 'sidebar' }) => {
  const done = isQuizDone(quiz);
  const title = quiz?.title || quiz?.documentId?.title || quiz?.workspaceId?.title || `Quiz - ${formatDate(quiz?.createdAt)}`;
  const count = quiz?.totalQuestions ?? quiz?.questions?.length ?? 0;
  const path = done ? `/quizzes/${quiz._id}/results` : `/quizzes/${quiz._id}`;
  const score = quiz?.score ?? 0;

  return (
    <article className="group app-panel app-panel-hover relative flex flex-col gap-5 p-5" onPointerEnter={() => preloadRoute(path)}>
      <div className="flex items-start gap-4">
        {done ? (
          <ProgressRing value={score} label="Score" size={60} stroke={6} color="var(--color-quiz)">
            <span className="text-xs font-black text-slate-900 tabular-nums">{score}%</span>
          </ProgressRing>
        ) : (
          <span className="grid h-15 w-15 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-700 transition-transform duration-300 group-hover:scale-105">
            <Play className="h-5 w-5 fill-current" />
          </span>
        )}
        <div className="min-w-0 flex-1 pr-7">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-950">
            <Link to={path} state={{ from: context }} className="after:absolute after:inset-0 after:rounded-2xl">
              {title}
            </Link>
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-500">Created {formatDate(quiz?.createdAt)}</p>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 text-xs font-bold">
        <span className="text-slate-600">
          {count} {count === 1 ? 'question' : 'questions'}
        </span>
        <span className="flex items-center gap-1.5 text-emerald-800">
          {done ? <BarChart2 className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {done ? 'View results' : 'Start quiz'}
        </span>
      </div>
      {onDelete && (
        <button
          type="button"
          aria-label={`Delete ${title}`}
          onClick={() => onDelete(quiz)}
          className="press absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </article>
  );
};

export default QuizCard;
