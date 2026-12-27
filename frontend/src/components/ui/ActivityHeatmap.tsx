import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { IActivityDay } from '../../types/models';

// Colours come from theme tokens (--heat-0..4 in index.css), so empty days stay soft in both themes.
const LEVELS = [0, 1, 2, 3, 4];
const levelOf = (count: number) => (count <= 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4);
const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const describe = (day: IActivityDay) => `${dayFormat.format(utc(day.date))}: ${day.count} ${day.count === 1 ? 'activity' : 'activities'}`;
const ROW_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

const summarize = (days: IActivityDay[]) => {
  let longest = 0;
  let run = 0;
  let busiest = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
    busiest = Math.max(busiest, day.count);
  }
  return {
    active: days.filter((day) => day.count > 0).length,
    longest,
    busiest,
    lastWeek: days.slice(-7).reduce((total, day) => total + day.count, 0),
  };
};

/** A year of study activity, one column per week, with a short summary beside it. Dates are UTC days, matching the API. */
const ActivityHeatmap: React.FC<{ days: IActivityDay[] }> = ({ days }) => {
  const [active, setActive] = useState<IActivityDay | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const byDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days]);
  const stats = useMemo(() => summarize(days), [days]);
  const today = days[days.length - 1]?.date;

  // The grid only re-renders when the data changes; hovering updates the caption alone.
  const grid = useMemo(() => {
    if (!days.length) return null;
    const lead = utc(days[0].date).getUTCDay();
    const cells: (IActivityDay | null)[] = [...Array(lead).fill(null), ...days];
    const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) => cells.slice(week * 7, week * 7 + 7));
    return weeks.map((week, index) => {
      const first = week.find(Boolean);
      const previous = weeks[index - 1]?.find(Boolean);
      const month = first && monthFormat.format(utc(first.date));
      const monthOf = (offset: number) => {
        const cell = weeks[index + offset]?.find(Boolean);
        return cell && monthFormat.format(utc(cell.date));
      };
      // Label a month where it starts, unless the next month starts too close for both labels to fit.
      const startsHere = month && (!previous || monthFormat.format(utc(previous.date)) !== month);
      const showMonth = startsHere && monthOf(1) === month && monthOf(2) === month;
      return (
        <div key={index} className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <span className="relative h-4 text-[11px] font-medium text-muted-foreground">
            {showMonth && <span className="absolute left-0 whitespace-nowrap">{month}</span>}
          </span>
          {Array.from({ length: 7 }, (_, row) => {
            const day = week[row];
            return day ? (
              <span
                key={row}
                data-day={day.date}
                title={describe(day)}
                className={cn('heat-cell aspect-square rounded-[3px]', day.date === today && 'outline outline-1 outline-offset-1 outline-emerald-500')}
                style={{ backgroundColor: `var(--heat-${levelOf(day.count)})`, '--i': index } as React.CSSProperties}
              />
            ) : (
              <span key={row} className="aspect-square" />
            );
          })}
        </div>
      );
    });
  }, [days, today]);

  // On narrow screens the grid scrolls sideways; start at the most recent weeks.
  useLayoutEffect(() => {
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, [days]);

  const pick = (event: React.MouseEvent) => {
    const date = (event.target as HTMLElement).dataset?.day;
    if (date) setActive(byDate.get(date) ?? null);
  };

  const tiles: [string, string][] = [
    ['Active days', String(stats.active)],
    ['Longest run', `${stats.longest} ${stats.longest === 1 ? 'day' : 'days'}`],
    ['Busiest day', String(stats.busiest)],
    ['Last 7 days', String(stats.lastWeek)],
  ];

  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-center">
      <div className="min-w-0 flex-1">
        <div ref={scroller} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex min-w-[38rem] gap-[3px]" role="img" aria-label={`Active on ${stats.active} of the last ${days.length} days`} onMouseOver={pick} onMouseLeave={() => setActive(null)}>
            <div className="sticky left-0 z-10 mr-1 flex w-7 shrink-0 flex-col gap-[3px] bg-card text-[10px] font-medium text-muted-foreground" aria-hidden="true">
              <span className="h-4" />
              {ROW_LABELS.map((label, row) => (
                <span key={row} className="flex flex-1 items-center">{label}</span>
              ))}
            </div>
            {grid}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span aria-live="polite" className="tabular-nums">{active ? describe(active) : 'Point at a day to see what you did'}</span>
          <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
            Less
            {LEVELS.map((level) => (
              <span key={level} className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: `var(--heat-${level})` }} />
            ))}
            More
          </span>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:w-60 xl:shrink-0 xl:grid-cols-2">
        {tiles.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-secondary/50 px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default ActivityHeatmap;
