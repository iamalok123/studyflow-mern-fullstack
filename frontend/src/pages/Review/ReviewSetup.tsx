import React, { useMemo, useState } from 'react';
import { Brain, Clock3, Eye, Layers, Play, Shuffle, Star, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import type { IDueCard, IDueReview } from '../../types/models';

const SIZES = [10, 20, 0] as const; // 0 means every card
const SECONDS_PER_CARD = 12;

const STEPS = [
  { icon: Brain, title: 'Recall', text: 'Read the question and answer it in your head.' },
  { icon: Eye, title: 'Reveal', text: 'Flip the card (click it or press Space) to check.' },
  { icon: ThumbsUp, title: 'Rate', text: 'Say how well you knew it. StudyFlow picks the next review date.' },
];

const shuffled = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

interface ReviewSetupProps {
  review: IDueReview;
  onStart: (cards: IDueCard[]) => void;
}

/** What is due, how the review works, and a few choices before the first card. */
const ReviewSetup: React.FC<ReviewSetupProps> = ({ review, onStart }) => {
  const [deck, setDeck] = useState('all');
  const [size, setSize] = useState<number>(review.cards.length > 20 ? 20 : 0);
  const [starredOnly, setStarredOnly] = useState(false);
  const [shuffle, setShuffle] = useState(false);

  const decks = useMemo(() => {
    const counts = new Map<string, { title: string; count: number }>();
    review.cards.forEach((card) => {
      const entry = counts.get(card.setId) ?? { title: card.setTitle, count: 0 };
      entry.count += 1;
      counts.set(card.setId, entry);
    });
    return [...counts.entries()].map(([id, value]) => ({ id, ...value }));
  }, [review.cards]);

  const pool = review.cards.filter((card) => (deck === 'all' || card.setId === deck) && (!starredOnly || card.isStarred));
  const chosen = size ? pool.slice(0, size) : pool;
  const minutes = Math.max(1, Math.round((chosen.length * SECONDS_PER_CARD) / 60));
  const starredCount = review.cards.filter((card) => card.isStarred).length;

  return (
    <div className='mx-auto grid max-w-4xl gap-5 lg:grid-cols-[1.1fr_0.9fr]'>
      <section className='rise app-panel p-6 sm:p-7'>
        <p className='text-sm font-semibold text-emerald-700'>Today</p>
        <h2 className='mt-1 text-3xl font-semibold tracking-tight text-foreground'>{review.totalDue} {review.totalDue === 1 ? 'card' : 'cards'} due</h2>
        <p className='mt-1 text-sm text-muted-foreground'>
          These are cards you are about to forget. Reviewing them now keeps them in memory for longer each time.
        </p>

        <h3 className='mt-6 text-sm font-semibold text-foreground'>Deck</h3>
        <div className='mt-2 flex flex-wrap gap-2'>
          {[{ id: 'all', title: 'All decks', count: review.cards.length }, ...decks].map((item) => (
            <button
              key={item.id}
              type='button'
              aria-pressed={deck === item.id}
              onClick={() => setDeck(item.id)}
              className={cn('press inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors', deck === item.id ? 'border-emerald-500 bg-emerald-500/10 text-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground')}
            >
              <Layers className='h-3.5 w-3.5 shrink-0' aria-hidden='true' />
              <span className='truncate'>{item.title}</span>
              <span className='rounded-full bg-secondary px-1.5 text-xs tabular-nums'>{item.count}</span>
            </button>
          ))}
        </div>

        <h3 className='mt-6 text-sm font-semibold text-foreground' id='size-label'>How many cards</h3>
        <div role='radiogroup' aria-labelledby='size-label' className='mt-2 grid grid-cols-3 gap-2'>
          {SIZES.map((option) => {
            const label = option ? `${option} cards` : 'All due';
            return (
              <button
                key={option}
                type='button'
                role='radio'
                aria-checked={size === option}
                aria-label={label}
                onClick={() => setSize(option)}
                className={cn('press rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors', size === option ? 'border-emerald-500 bg-emerald-500/10 text-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground')}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className='mt-6 grid gap-3'>
          <label className='flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3'>
            <span className='flex items-center gap-2.5 text-sm font-medium text-foreground'><Star className='h-4 w-4 text-amber-500' aria-hidden='true' /> Starred only <span className='text-xs text-muted-foreground'>({starredCount})</span></span>
            <Switch checked={starredOnly} onCheckedChange={setStarredOnly} aria-label='Starred only' />
          </label>
          <label className='flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3'>
            <span className='flex items-center gap-2.5 text-sm font-medium text-foreground'><Shuffle className='h-4 w-4 text-indigo-500' aria-hidden='true' /> Shuffle order</span>
            <Switch checked={shuffle} onCheckedChange={setShuffle} aria-label='Shuffle order' />
          </label>
        </div>

        <div className='mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between'>
          <p className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Clock3 className='h-4 w-4' aria-hidden='true' />
            {chosen.length ? <>{chosen.length} {chosen.length === 1 ? 'card' : 'cards'} · about {minutes} min</> : 'No cards match these options'}
          </p>
          <Button size='lg' className='rounded-full px-6' disabled={!chosen.length} onClick={() => onStart(shuffle ? shuffled(chosen) : chosen)}>
            <Play aria-hidden='true' /> Start review
          </Button>
        </div>
      </section>

      <aside className='rise app-panel p-6 sm:p-7' style={{ animationDelay: '80ms' }}>
        <h2 className='text-lg font-semibold text-foreground'>How Daily Review works</h2>
        <ol className='mt-4 grid gap-4'>
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className='flex gap-3'>
              <span className='grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/12 text-emerald-700'><Icon className='h-4 w-4' aria-hidden='true' /></span>
              <span>
                <span className='block text-sm font-semibold text-foreground'>{index + 1}. {title}</span>
                <span className='block text-sm text-muted-foreground'>{text}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className='mt-6 rounded-2xl bg-secondary p-4 text-sm'>
          <p className='font-semibold text-foreground'>What the ratings mean</p>
          <dl className='mt-2 grid gap-1.5 text-muted-foreground'>
            <div><dt className='inline font-semibold text-rose-600'>Again</dt> <dd className='inline'>– forgot it. It comes back later in this session.</dd></div>
            <div><dt className='inline font-semibold text-amber-600'>Hard</dt> <dd className='inline'>– got it, with effort. A short wait.</dd></div>
            <div><dt className='inline font-semibold text-emerald-600'>Good</dt> <dd className='inline'>– knew it. A longer wait.</dd></div>
            <div><dt className='inline font-semibold text-sky-600'>Easy</dt> <dd className='inline'>– instant. The longest wait.</dd></div>
          </dl>
        </div>
        <p className='mt-4 text-xs text-muted-foreground'>Keyboard: <kbd className='rounded border border-border px-1'>Space</kbd> flip · <kbd className='rounded border border-border px-1'>1</kbd>–<kbd className='rounded border border-border px-1'>4</kbd> rate · <kbd className='rounded border border-border px-1'>S</kbd> star</p>
      </aside>
    </div>
  );
};

export default ReviewSetup;
