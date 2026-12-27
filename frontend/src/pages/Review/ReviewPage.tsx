import React, { useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { invalidate, load, useResource } from '../../lib/resource';
import type { IDueCard } from '../../types/models';
import CaughtUp from './CaughtUp';
import ReviewSetup from './ReviewSetup';
import ReviewSession from './ReviewSession';

const ReviewPage = () => {
  const { data, error, isLoading, refresh } = useResource(queries.review());
  // The cards chosen on the start screen; null while choosing.
  const [session, setSession] = useState<IDueCard[] | null>(null);
  // A new round remounts the session so it starts from a fresh copy.
  const [round, setRound] = useState(0);
  const startNextRound = async () => {
    try {
      invalidate('review');
      await load(queries.review());
      setSession(null);
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't load more cards"));
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="mx-auto max-w-xl space-y-5" role="status" aria-label="Loading">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-16" />
        </div>
      );
    }
    if (!data) {
      return <EmptyState title="Couldn't load your review" description={errorMessage(error, 'Please try again.')} buttonText="Try again" onActionClick={refresh} />;
    }
    if (!data.cards.length) return <CaughtUp />;
    if (!session) {
      return <ReviewSetup review={data} onStart={(cards) => { setSession(cards); setRound((current) => current + 1); }} />;
    }
    return <ReviewSession key={round} cards={session} remaining={Math.max(0, data.totalDue - session.length)} onRestart={startNextRound} />;
  };

  return (
    <div className="app-page pb-16">
      <PageHeader title="Daily Review" subtitle="Short daily practice that brings back cards right before you forget them" />
      {renderContent()}
    </div>
  );
};

export default ReviewPage;
