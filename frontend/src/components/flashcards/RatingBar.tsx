import React from 'react';
import { nextIntervalDays, type Rating } from '../../lib/study';

const RATINGS: { rating: Rating; label: string; hint: string; style: string }[] = [
  { rating: 'again', label: 'Again', hint: 'Forgot it', style: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100' },
  { rating: 'hard', label: 'Hard', hint: 'With effort', style: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100' },
  { rating: 'good', label: 'Good', hint: 'Knew it', style: 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100' },
  { rating: 'easy', label: 'Easy', hint: 'Instantly', style: 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100' },
];

interface RatingBarProps {
  card: any;
  onRate: (rating: Rating) => void;
  disabled?: boolean;
  /** Show what each rating means and when the card returns, in words. */
  hints?: boolean;
}

/** Recall buttons with the interval the server will actually schedule. Keys 1 to 4 do the same. */
const RatingBar: React.FC<RatingBarProps> = ({ card, onRate, disabled = false, hints = false }) => (
  <div className="grid grid-cols-4 gap-2" role="group" aria-label="How well did you remember this?">
    {RATINGS.map(({ rating, label, hint, style }, index) => {
      const days = nextIntervalDays(rating, card);
      return (
        <button
          key={rating}
          type="button"
          onClick={() => onRate(rating)}
          disabled={disabled}
          title={`Next review in ${days} ${days === 1 ? 'day' : 'days'} (press ${index + 1})`}
          className={`press flex flex-col items-center rounded-xl border px-2 py-2.5 transition-[background-color,opacity] disabled:cursor-not-allowed disabled:opacity-45 ${style}`}
        >
          <span className="text-sm font-bold">{label}</span>
          {hints && <span className="text-[11px] font-medium opacity-80">{hint}</span>}
          <span className="text-xs font-semibold tabular-nums">{hints ? (rating === 'again' ? 'Back this session' : `In ${days} ${days === 1 ? 'day' : 'days'}`) : `${days}d`}</span>
        </button>
      );
    })}
  </div>
);

export default RatingBar;
