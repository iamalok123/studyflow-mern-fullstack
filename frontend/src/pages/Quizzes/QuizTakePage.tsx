import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import quizService from '../../services/quizService';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { errorMessage } from '../../lib/format';
import { invalidate } from '../../lib/resource';
import { isTypingOrModal } from '../../lib/study';
import type { IQuizItem } from '../../types/models';
import { quizBackLink } from './quizBackLink';
import { useQuizDraft } from './useQuizDraft';

const LETTERS = ['A', 'B', 'C', 'D'];

const QuizRunner: React.FC<{ quiz: IQuizItem; from: string }> = ({ quiz, from }) => {
  const navigate = useNavigate();
  const { answers, choose, clearDraft } = useQuizDraft(quiz._id);
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const answered = quiz.questions.filter((_, i) => answers[i] !== undefined).length;
  const isLast = index === total - 1;

  const submit = async () => {
    const missing = quiz.questions.findIndex((_, i) => answers[i] === undefined);
    if (missing !== -1) {
      setIndex(missing);
      toast.error(`Question ${missing + 1} still needs an answer`);
      return;
    }
    setSubmitting(true);
    try {
      await quizService.submitQuiz(
        quiz._id,
        quiz.questions.map((item, i) => ({ questionIndex: i, selectedAnswer: item.options[answers[i]] }))
      );
      clearDraft();
      invalidate('quizzes', 'dashboard');
      navigate(`/quizzes/${quiz._id}/results`, { replace: true, state: { from } });
    } catch (error) {
      toast.error(errorMessage(error, 'Failed to submit quiz'));
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const inOptions = target.matches?.('input[type="radio"]');
      if (submitting || event.repeat || (isTypingOrModal(event) && !inOptions) || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toUpperCase();
      const option = LETTERS.includes(key) ? LETTERS.indexOf(key) : Number(event.key) - 1;
      if (option >= 0 && option < question.options.length) choose(index, option);
      else if (inOptions) return;
      else if (event.key === 'ArrowRight') setIndex((current) => Math.min(total - 1, current + 1));
      else if (event.key === 'ArrowLeft') setIndex((current) => Math.max(0, current - 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choose, index, question, submitting, total]);

  return (
    <>
      <PageHeader title={quiz.title || 'Take Quiz'} />

      <nav aria-label="Questions" className="mb-6 flex flex-wrap gap-1.5">
        {quiz.questions.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            disabled={submitting}
            aria-label={`Question ${i + 1}, ${answers[i] === undefined ? 'not answered' : 'answered'}`}
            aria-current={i === index ? 'step' : undefined}
            className={`press h-9 min-w-9 rounded-lg px-2 text-xs font-bold tabular-nums transition-colors ${
              i === index
                ? 'bg-slate-950 text-white'
                : answers[i] !== undefined
                  ? 'bg-amber-200 text-amber-950 hover:bg-amber-300'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-300'
            }`}
          >
            {i + 1}
          </button>
        ))}
        <span className="ml-auto self-center text-sm font-bold text-slate-700 tabular-nums" aria-live="polite">
          {answered} of {total} answered
        </span>
      </nav>

      <fieldset key={index} disabled={submitting} className="page-enter app-panel p-5 sm:p-8">
        <legend className="sr-only">Question {index + 1}</legend>
        <p className="text-sm font-bold text-amber-800">
          Question {index + 1} of {total}
        </p>
        <h2 className="mb-6 mt-2 text-xl font-bold leading-relaxed text-slate-950">{question.question}</h2>
        <div className="space-y-3">
          {question.options.map((option, i) => {
            const selected = answers[index] === i;
            return (
              <label
                key={i}
                className={`press rise flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-3.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-600 ${
                  selected ? 'border-amber-500 bg-amber-50' : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/40'
                }`}
                style={{ '--i': i } as React.CSSProperties}
              >
                <input type="radio" name={`question-${index}`} checked={selected} onChange={() => choose(index, i)} className="sr-only" />
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-black transition-colors ${
                    selected ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {selected ? <Check className="pop h-4 w-4" strokeWidth={3} /> : LETTERS[i]}
                </span>
                <span className="text-base font-medium leading-snug text-slate-900">{option}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => setIndex(index - 1)} disabled={index === 0 || submitting}>
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <span className="hidden text-xs font-medium text-slate-600 sm:block">Press A to D to answer, arrow keys to move</span>
        {isLast || answered === total ? (
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        ) : (
          <Button onClick={() => setIndex(index + 1)} disabled={submitting}>
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </>
  );
};

const QuizTakePage = () => {
  const { quizId = '' } = useParams();
  const from = useLocation().state?.from || 'sidebar';
  const [result, setResult] = useState<{ quizId: string; quiz: IQuizItem | null; error?: unknown } | null>(null);

  useEffect(() => {
    let active = true;
    quizService
      .getQuizById(quizId)
      .then((response) => active && setResult({ quizId, quiz: response.data }))
      .catch((error) => active && setResult({ quizId, quiz: null, error }));
    return () => {
      active = false;
    };
  }, [quizId]);

  const loaded = result?.quizId === quizId ? result : null;
  const quiz = loaded?.quiz;
  const back = quizBackLink(from, { workspace: quiz?.workspaceId, document: quiz?.documentId });

  return (
    <div className="app-page max-w-3xl pb-16">
      <Link to={back.to} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-700 transition-colors hover:text-emerald-700">
        <ArrowLeft className="h-4 w-4" />
        {back.label}
      </Link>
      {!loaded ? (
        <div className="space-y-5" role="status" aria-label="Loading quiz">
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : quiz?.questions?.length ? (
        <QuizRunner key={quiz._id} quiz={quiz} from={from} />
      ) : (
        <EmptyState title="Quiz unavailable" description={loaded.error ? errorMessage(loaded.error, 'It could not be loaded.') : 'This quiz has no questions.'} />
      )}
    </div>
  );
};

export default QuizTakePage;
