import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import quizService from '../../services/quizService';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import AnimatedNumber from '../../components/ui/AnimatedNumber';
import FilterPills from '../../components/ui/FilterPills';
import ProgressRing from '../../components/ui/ProgressRing';
import { Skeleton } from '../../components/ui/Skeleton';
import { errorMessage } from '../../lib/format';
import QuestionReview, { type QuestionResult } from './QuestionReview';
import { quizBackLink } from './quizBackLink';

const headline = (score: number) => {
  if (score >= 90) return 'Outstanding work';
  if (score >= 70) return 'Good work';
  if (score >= 50) return 'A solid start';
  return 'Worth another pass';
};

const Results: React.FC<{ quiz: any; results: QuestionResult[] }> = ({ quiz, results }) => {
  const [filter, setFilter] = useState<'all' | 'mistakes'>('all');
  const mistakes = results.filter((result) => !result.isCorrect);
  const correct = results.length - mistakes.length;
  const shown = filter === 'mistakes' ? mistakes : results;

  // Jumping to a question the filter hides has to show it first.
  const jumpTo = (result: QuestionResult) => {
    if (result.isCorrect) setFilter('all');
    requestAnimationFrame(() => document.getElementById(`question-${result.questionIndex + 1}`)?.scrollIntoView({ behavior: 'smooth' }));
  };

  return (
    <>
      <PageHeader title={`${quiz.title || 'Quiz'} Results`} />
      <section className="app-panel mb-8 flex flex-col items-center gap-6 p-6 sm:flex-row sm:gap-8 sm:p-8">
        <ProgressRing value={quiz.score} label="Score" size={148} stroke={12} color="var(--color-quiz)">
          <AnimatedNumber value={quiz.score} suffix="%" className="text-3xl font-bold text-foreground" />
        </ProgressRing>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-foreground">{headline(quiz.score)}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {correct} of {results.length} correct
            {mistakes.length > 0 && '. The questions you missed are worth reading first.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-1.5 sm:justify-start">
            {results.map((result, index) => (
              <button
                key={result.questionIndex}
                type="button"
                onClick={() => jumpTo(result)}
                aria-label={`Go to question ${index + 1}, ${result.isCorrect ? 'correct' : 'incorrect'}`}
                className={`press rise h-9 min-w-9 rounded-lg px-2 text-xs font-bold tabular-nums ${
                  result.isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-100 text-rose-900 ring-1 ring-rose-300'
                }`}
                style={{ '--i': index } as React.CSSProperties}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">Question by question</h2>
        {mistakes.length > 0 && (
          <FilterPills
            label="Filter questions"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All (${results.length})` },
              { value: 'mistakes', label: `Mistakes (${mistakes.length})` },
            ]}
          />
        )}
      </div>
      <div className="space-y-5">
        {shown.map((result) => (
          <QuestionReview key={result.questionIndex} result={result} />
        ))}
      </div>
    </>
  );
};

const QuizResultPage = () => {
  const { quizId = '' } = useParams();
  const from = useLocation().state?.from || 'sidebar';
  const [loaded, setLoaded] = useState<{ quizId: string; data?: any; error?: unknown } | null>(null);

  useEffect(() => {
    let active = true;
    quizService
      .getQuizResults(quizId)
      .then((response) => active && setLoaded({ quizId, data: response.data }))
      .catch((error) => active && setLoaded({ quizId, error }));
    return () => {
      active = false;
    };
  }, [quizId]);

  const current = loaded?.quizId === quizId ? loaded : null;
  const quiz = current?.data?.quiz;
  const results = current?.data?.detailedResults;
  const back = quizBackLink(from, { workspace: quiz?.workspace, document: quiz?.document });

  return (
    <div className="app-page max-w-4xl pb-16">
      <Link to={back.to} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-700 transition-colors hover:text-emerald-700">
        <ArrowLeft className="h-4 w-4" />
        {back.label}
      </Link>
      {!current ? (
        <div className="space-y-5" role="status" aria-label="Loading results">
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : quiz && results ? (
        <Results key={quizId} quiz={quiz} results={results} />
      ) : (
        <EmptyState title="No results to show" description={errorMessage(current.error, 'Finish the quiz to see your results.')} />
      )}
    </div>
  );
};

export default QuizResultPage;
