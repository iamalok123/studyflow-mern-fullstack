import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Brain, Eye, Flag, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import Flashcard from '../../components/flashcards/Flashcard';
import RatingBar from '../../components/flashcards/RatingBar';
import flashcardService from '../../services/flashcardService';
import { errorMessage } from '../../lib/format';
import { invalidate } from '../../lib/resource';
import { isTypingOrModal, type Rating } from '../../lib/study';
import type { IDueCard } from '../../types/models';
import SessionSummary from './SessionSummary';

interface ReviewSessionProps {
  cards: IDueCard[];
  /** Cards still due after this session. */
  remaining: number;
  onRestart: () => void;
}

const STEPS = [
  { icon: Brain, label: 'Recall' },
  { icon: Eye, label: 'Reveal' },
  { icon: ThumbsUp, label: 'Rate' },
];
const TALLY: { rating: Rating; label: string; dot: string }[] = [
  { rating: 'again', label: 'Again', dot: 'bg-rose-500' },
  { rating: 'hard', label: 'Hard', dot: 'bg-amber-500' },
  { rating: 'good', label: 'Good', dot: 'bg-emerald-500' },
  { rating: 'easy', label: 'Easy', dot: 'bg-sky-500' },
];

const RATING_KEYS: Record<string, Rating> = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
const refreshStudyData = () => invalidate('review', 'flashcards', 'dashboard');

const ReviewSession: React.FC<ReviewSessionProps> = ({ cards, remaining, onRestart }) => {
  // The queue is a copy: background refreshes must not reshuffle a session in progress.
  const [queue, setQueue] = useState<IDueCard[]>(cards);
  const [ended, setEnded] = useState(false);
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

  if (!card || ended) {
    // Cards left unrated in an ended session are still due.
    const left = remaining + (ended ? queue.length : 0);
    return <SessionSummary tally={tally} remaining={left} saving={saving > 0} onContinue={onRestart} />;
  }
  const step = isFlipped ? 2 : 0;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="app-panel p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground tabular-nums">Card {rated + 1} of {total}</p>
            <p className="truncate text-xs text-muted-foreground">{card.setTitle}</p>
          </div>
          <button type="button" onClick={() => setEnded(true)} className="press inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <Flag className="h-3.5 w-3.5" aria-hidden="true" /> End session
          </button>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={rated}>
          <div className="h-full origin-left rounded-full bg-emerald-500 transition-transform duration-500 ease-out-soft" style={{ transform: `scaleX(${total ? rated / total : 0})` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Your ratings so far">
          {TALLY.map(({ rating, label, dot }) => (
            <span key={rating} className="inline-flex items-center gap-1.5"><span className={cn('h-2 w-2 rounded-full', dot)} aria-hidden="true" />{label} <b className="text-foreground tabular-nums">{tally[rating]}</b></span>
          ))}
        </div>
      </div>

      <ol className="flex items-center justify-center gap-2 text-xs font-semibold" aria-label="Steps for this card">
        {STEPS.map(({ icon: Icon, label }, index) => (
          <li key={label} className="flex items-center gap-2">
            <span aria-current={index === step ? 'step' : undefined} className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors', index === step ? 'bg-emerald-500 text-[#022C22]' : index < step ? 'bg-emerald-500/15 text-emerald-700' : 'bg-secondary text-muted-foreground')}>
              <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
            </span>
            {index < STEPS.length - 1 && <span className="h-px w-4 bg-border" aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <div key={`${card._id}-${rated}`} className="page-enter">
        <Flashcard flashcard={card} onToggleStar={toggleStar} isFlipped={isFlipped} onFlip={() => setIsFlipped((current) => !current)} />
      </div>

      <RatingBar card={card} onRate={rate} disabled={!isFlipped} hints />
      <p className="text-center text-sm text-muted-foreground">
        {isFlipped ? 'How well did you remember it? Pick a rating or press 1 to 4.' : 'Answer it in your head first, then click the card or press Space to check.'}
      </p>
    </div>
  );
};

export default ReviewSession;
