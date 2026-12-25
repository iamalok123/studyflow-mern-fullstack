import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { BrainCircuit } from 'lucide-react';
import quizService from '../../services/quizService';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import QuizCard from '../../components/quizzes/QuizCard';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { optimisticRemove } from '../../components/common/optimisticRemove';
import FilterPills from '../../components/ui/FilterPills';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { invalidate, useResource } from '../../lib/resource';
import { isQuizDone } from '../../lib/study';
import type { IQuizSummary } from '../../types/models';

const QuizListPage = () => {
  const { data: quizzes, error, isLoading, refresh } = useResource(queries.quizzes());
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [toDelete, setToDelete] = useState<IQuizSummary | null>(null);
  const done = (quizzes ?? []).filter(isQuizDone);
  const todo = (quizzes ?? []).filter((quiz) => !isQuizDone(quiz));
  const shown = filter === 'done' ? done : filter === 'todo' ? todo : (quizzes ?? []);

  const handleDelete = async () => {
    const target = toDelete;
    if (!target) return;
    setToDelete(null);
    try {
      await optimisticRemove('quizzes', target, () => quizService.deleteQuiz(target._id));
      invalidate('quizzes', 'dashboard');
      toast.success('Quiz deleted');
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to delete quiz'));
    }
  };

  const renderContent = () => {
    if (isLoading) return <CardGridSkeleton height="h-40" />;
    if (error && !quizzes) {
      return <EmptyState title="Couldn't load your quizzes" description={errorMessage(error, 'Please try again.')} buttonText="Try again" onActionClick={refresh} />;
    }
    if (!quizzes?.length) {
      return <EmptyState title="No quizzes yet" description="Open a document or workspace and generate your first quiz." icon={BrainCircuit} />;
    }
    return (
      <>
        <div className="mb-5">
          <FilterPills
            label="Filter quizzes"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All (${quizzes.length})` },
              { value: 'todo', label: `To do (${todo.length})` },
              { value: 'done', label: `Completed (${done.length})` },
            ]}
          />
        </div>
        {shown.length === 0 && <p className="py-16 text-center text-sm font-semibold text-slate-600">No quizzes here yet.</p>}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((quiz, index) => (
            <div key={quiz._id} className="rise *:h-full" style={{ '--i': index } as React.CSSProperties}>
              <QuizCard quiz={quiz} onDelete={setToDelete} />
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="app-page pb-16">
      <PageHeader title="Quizzes" subtitle="Practice questions and the scores you've earned" />
      {renderContent()}
      <ConfirmDialog isOpen={Boolean(toDelete)} onClose={() => setToDelete(null)} onConfirm={handleDelete} confirmText="Delete" title="Delete this quiz?">
        <span className="font-bold text-slate-900">{toDelete?.title}</span> and its results will be removed. This can't be undone.
      </ConfirmDialog>
    </div>
  );
};

export default QuizListPage;
