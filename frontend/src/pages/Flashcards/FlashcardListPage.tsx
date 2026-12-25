import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import FlashcardSetCard from '../../components/flashcards/FlashcardSetCard';
import FilterPills from '../../components/ui/FilterPills';
import { CardGridSkeleton } from '../../components/ui/Skeleton';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { useResource } from '../../lib/resource';
import { deckStats } from '../../lib/study';

const FlashcardListPage = () => {
  const { data: decks, error, isLoading, refresh } = useResource(queries.decks());
  const [filter, setFilter] = useState<'all' | 'due'>('all');
  const dueDecks = (decks ?? []).filter((deck) => deckStats(deck).due > 0);
  const totalDue = dueDecks.reduce((sum, deck) => sum + deckStats(deck).due, 0);
  const shown = filter === 'due' ? dueDecks : (decks ?? []);

  const renderContent = () => {
    if (isLoading) return <CardGridSkeleton height="h-40" />;
    if (error && !decks) {
      return <EmptyState title="Couldn't load your flashcards" description={errorMessage(error, 'Please try again.')} buttonText="Try again" onActionClick={refresh} />;
    }
    if (!decks?.length) {
      return <EmptyState title="No flashcard sets yet" description="Open a document or workspace and generate your first set." icon={BookOpen} />;
    }
    return (
      <>
        <div className="mb-5">
          <FilterPills
            label="Filter sets"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `All (${decks.length})` },
              { value: 'due', label: `Due (${dueDecks.length})` },
            ]}
          />
        </div>
        {shown.length === 0 && <p className="py-16 text-center text-sm font-semibold text-slate-600">Nothing is due. You're up to date.</p>}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((deck, index) => (
            <div key={deck._id} className="rise *:h-full" style={{ '--i': index } as React.CSSProperties}>
              <FlashcardSetCard flashcardSet={deck} />
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="app-page pb-16">
      <PageHeader title="Flashcard Sets" subtitle="Every deck you've generated, with what's due next">
        {totalDue > 0 && (
          <Link to="/review" className="press app-primary-action h-11">
            Review {totalDue} due
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </PageHeader>
      {renderContent()}
    </div>
  );
};

export default FlashcardListPage;
