import React from 'react';
import { Check, Flame, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import AnimatedNumber from '../ui/AnimatedNumber';
import { streakSummary } from './activity';

const dayName = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' });

interface ActivityCardProps {
  activity: { date: string; count: number }[];
  streak: number;
  className?: string;
}

/** Streak, best run and the last seven days, with what to do today. */
const ActivityCard: React.FC<ActivityCardProps> = ({ activity, streak, className }) => {
  const { current, best, week, studiedToday } = streakSummary(activity, streak);
  const hint = studiedToday ? 'Done for today. Come back tomorrow.' : current > 0 ? 'Study today to keep your streak.' : 'Start a streak today with one short session.';

  return (
    <section aria-label='Study streak' className={cn('rise relative flex flex-col overflow-hidden rounded-2xl bg-[#0F172A] p-5 text-[#F8FAFC] sm:p-6 panel-sheen dark:border dark:border-border dark:bg-card', className)}>
      <div className='pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl' aria-hidden='true' />
      <div className='relative flex items-start justify-between gap-3'>
        <div>
          <p className='text-sm font-medium text-[#CBD5E1]'>Study streak</p>
          <p className='mt-1 flex items-baseline gap-2'>
            <AnimatedNumber value={current} className='text-5xl font-bold tracking-tight' />
            <span className='text-base font-medium text-[#CBD5E1]'>{current === 1 ? 'day' : 'days'}</span>
          </p>
        </div>
        <span className={cn('grid h-12 w-12 place-items-center rounded-2xl', current ? 'bg-amber-400/15 text-[#FCD34D]' : 'bg-[#F8FAFC]/5 text-[#64748B]')}>
          <Flame className={cn('h-6 w-6', current && studiedToday && 'flame-flicker')} aria-hidden='true' />
        </span>
      </div>

      {week.length > 0 && (
        <ol className='relative mt-6 grid grid-cols-7 gap-1.5'>
          {week.map((day, index) => {
            const name = dayName.format(new Date(`${day.date}T00:00:00Z`));
            const isToday = index === week.length - 1;
            return (
              <li key={day.date} className='flex flex-col items-center gap-2'>
                <span
                  className={cn(
                    'pop grid aspect-square w-full max-w-9 place-items-center rounded-full',
                    day.studied ? 'bg-[#34D399] text-[#022C22]' : 'border border-dashed border-[#F8FAFC]/25',
                    isToday && 'ring-2 ring-[#F8FAFC]/70 ring-offset-2 ring-offset-[#0F172A] dark:ring-offset-card'
                  )}
                  style={{ animationDelay: `${150 + index * 40}ms` }}
                >
                  {day.studied && <Check className='h-4 w-4' strokeWidth={3} aria-hidden='true' />}
                </span>
                <span className={cn('text-[11px] font-medium', isToday ? 'text-[#F8FAFC]' : 'text-[#94A3B8]')} aria-hidden='true'>{isToday ? 'Today' : name.slice(0, 2)}</span>
                <span className='sr-only'>{isToday ? 'Today' : name}: {day.studied ? 'studied' : 'no activity'}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className='relative mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#F8FAFC]/10 pt-4 text-sm'>
        <span className={cn('font-medium', studiedToday ? 'text-[#6EE7B7]' : 'text-[#E2E8F0]')}>{hint}</span>
        <span className='flex items-center gap-1.5 text-[#94A3B8]'><Trophy className='h-4 w-4 text-[#FCD34D]' aria-hidden='true' /> Best: {best} {best === 1 ? 'day' : 'days'}</span>
      </div>
    </section>
  );
};

export default ActivityCard;
