import React from 'react';
import { Link } from 'react-router-dom';
import AnimatedNumber from '../../components/ui/AnimatedNumber';
import ProgressRing from '../../components/ui/ProgressRing';
import Button from '../../components/common/Button';
import type { Rating } from '../../lib/study';

interface SessionSummaryProps {
  tally: Record<Rating, number>;
  remaining: number;
  saving: boolean;
  onContinue: () => void;
}

const LABELS: [Rating, string][] = [
  ['again', 'Again'],
  ['hard', 'Hard'],
  ['good', 'Good'],
  ['easy', 'Easy'],
];

const SessionSummary: React.FC<SessionSummaryProps> = ({ tally, remaining, saving, onContinue }) => {
  const total = tally.again + tally.hard + tally.good + tally.easy;
  const recalled = total ? Math.round(((total - tally.again) / total) * 100) : 0;

  return (
    <div className="app-panel pop mx-auto max-w-xl p-8 text-center sm:p-10">
      <ProgressRing value={recalled} label="Recalled" size={148} stroke={12} color="#10B981">
        <span>
          <AnimatedNumber value={recalled} suffix="%" className="block text-3xl font-bold text-foreground" />
          <span className="text-xs font-bold text-slate-600">recalled</span>
        </span>
      </ProgressRing>
      <h2 className="mt-5 text-2xl font-bold text-foreground">Review complete</h2>
      <p className="mt-1 text-sm text-slate-600">
        {total} {total === 1 ? 'answer' : 'answers'} rated. Each card is scheduled for its next visit, and cards you found hard come back sooner.
      </p>
      <dl className="mt-6 grid grid-cols-4 gap-2">
        {LABELS.map(([rating, label], index) => (
          <div key={rating} className="rise rounded-xl bg-slate-50 px-2 py-3" style={{ '--i': index } as React.CSSProperties}>
            <dt className="text-xs font-semibold text-slate-600">{label}</dt>
            <dd className="text-xl font-bold text-foreground tabular-nums">{tally[rating]}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {remaining > 0 && (
          <Button onClick={onContinue} disabled={saving}>
            {saving ? 'Saving...' : `Continue with ${remaining} more`}
          </Button>
        )}
        <Link to="/dashboard" className="press app-secondary-action h-11">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
};

export default SessionSummary;
