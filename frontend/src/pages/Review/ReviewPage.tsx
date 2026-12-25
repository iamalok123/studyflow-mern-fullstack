import React, { useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { errorMessage } from '../../lib/format';
import { queries } from '../../lib/queries';
import { invalidate, load, useResource } from '../../lib/resource';
import CaughtUp from './CaughtUp';
import ReviewSession from './ReviewSession';

const ReviewPage = () => {
  const { data, error, isLoading, refresh } = useResource(queries.review());
  // A new round remounts the session so it copies the newly loaded cards.
  const [round, setRound] = useState(0);
  const startNextRound = async () => {
    try {
      invalidate('review');
      await load(queries.review());
      setRound((current) => current + 1);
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
    return <ReviewSession key={round} review={data} onRestart={startNextRound} emptyState={<CaughtUp />} />;
  };

  return (
    <div className="app-page pb-16">
      <PageHeader title="Daily Review" subtitle="Everything due today, from all your decks, in one sitting" />
      {renderContent()}
    </div>
  );
};

export default ReviewPage;
