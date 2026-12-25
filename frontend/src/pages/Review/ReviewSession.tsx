import React, { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import Flashcard from '../../components/flashcards/Flashcard';
import RatingBar from '../../components/flashcards/RatingBar';
import flashcardService from '../../services/flashcardService';
import { errorMessage } from '../../lib/format';
import { invalidate } from '../../lib/resource';
import { isTypingOrModal, type Rating } from '../../lib/study';
import type { IDueCard, IDueReview } from '../../types/models';
import SessionSummary from './SessionSummary';

interface ReviewSessionProps {
  review: IDueReview;
  onRestart: () => void;
  emptyState: ReactNode;
}

const RATING_KEYS: Record<string, Rating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
const refreshStudyData = () => invalidate('review', 'flashcards', 'dashboard');

const ReviewSession: React.FC<ReviewSessionProps> = ({ review, onRestart, emptyState }) => {
  // The queue is a copy: background refreshes must not reshuffle a session in progress.
  const [queue, setQueue] = useState<IDueCard[]>(review.cards);
  const [remaining] = useState(review.totalDue - review.cards.length);
  const [tally, setTally] = useState<Record<Rating, number>>({ again: 0, hard: 0, good: 0, easy: 0 });
  const [isFlipped, setIsFlipped] = useState(false);
  const [saving, setSaving] = useState(0);
  const pending = useRef(new Set<Promise<unknown>>());

  const card = queue[0];
  const rated = tally.again + tally.hard + tally.good + tally.easy;
  const total = rated + queue.length;

  useEffect(() => {
    const saves = pending.current;
    return () => {
      if (saves.size) Promise.allSettled(saves).then(refreshStudyData);
      else refreshStudyData();
    };
  }, []);

  const rate = useCallback(
    (rating: Rating) => {
      if (!card || !isFlipped) return;
      setIsFlipped(false);
      setTally((current) => ({ ...current, [rating]: current[rating] + 1 }));
      setQueue(([current, ...rest]) => (rating === 'again' ? [...rest, { ...current, repetition: 0, interval: 1 }] : rest));
      setSaving((count) => count + 1);

      // Move on at once and save in the background; a failed save puts the card back in the queue.
      const save = flashcardService.reviewFlashcard(card._id, { rating }).catch((error) => {
        toast.error(errorMessage(error, "Couldn't save that review. The card is back in your queue."));
        setTally((current) => ({ ...current, [rating]: current[rating] - 1 }));
        setQueue((current) => (current.some((item) => item._id === card._id) ? current : [...current, card]));
      });
      pending.current.add(save);
      save.finally(() => {
        pending.current.delete(save);
        setSaving((count) => count - 1);
      });
    },
    [card, isFlipped]
  );

  const toggleStar = useCallback((cardId: string) => {
    const flip = () => setQueue((current) => current.map((item) => (item._id === cardId ? { ...item, isStarred: !item.isStarred } : item)));
    flip();
    flashcardService.toggleStar(cardId).catch((error) => {
      flip();
      toast.error(errorMessage(error, "Couldn't update the star"));
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!card || event.repeat || isTypingOrModal(event)) return;
      if (event.code === 'Space') {
        event.preventDefault();
        setIsFlipped((current) => !current);
      } else if (RATING_KEYS[event.key]) {
        rate(RATING_KEYS[event.key]);
      } else if (event.key.toLowerCase() === 's') {
        toggleStar(card._id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, rate, toggleStar]);

  if (!card) {
    if (!rated) return <>{emptyState}</>;
    return <SessionSummary tally={tally} remaining={remaining} saving={saving > 0} onContinue={onRestart} />;
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <div className="mb-2 flex justify-between gap-3 text-sm font-bold text-slate-700">
          <span className="truncate">{card.setTitle}</span>
          <span className="shrink-0 tabular-nums">{queue.length} left</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-indigo-100" role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={rated}>
          <div className="h-full origin-left rounded-full bg-card transition-transform duration-500 ease-out-soft" style={{ transform: `scaleX(${total ? rated / total : 0})` }} />
        </div>
      </div>

      <div key={`${card._id}-${rated}`} className="page-enter">
        <Flashcard flashcard={card} onToggleStar={toggleStar} isFlipped={isFlipped} onFlip={() => setIsFlipped((current) => !current)} />
      </div>

      <RatingBar card={card} onRate={rate} disabled={!isFlipped} />
      <p className="text-center text-xs font-medium text-slate-600">
        {isFlipped ? 'How well did you remember it? Press 1 to 4.' : 'Answer in your head first, then press Space to check.'}
      </p>
    </div>
  );
};

export default ReviewSession;
