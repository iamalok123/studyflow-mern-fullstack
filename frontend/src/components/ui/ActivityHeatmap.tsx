import React, { useMemo, useState } from 'react';
import type { IActivityDay } from '../../types/models';

// One hue, light to dark: more activity is darker.
const STEPS = ['#E8EFEC', '#A7E3CB', '#4FC79A', '#0E9F6E', '#056046'];
const levelOf = (count: number) => (count <= 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4);
const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const describe = (day: IActivityDay) =>
  `${dayFormat.format(new Date(`${day.date}T00:00:00Z`))}: ${day.count} ${day.count === 1 ? 'activity' : 'activities'}`;

/** Study activity by day, one column per week. Dates are UTC calendar days, matching the API. */
const ActivityHeatmap: React.FC<{ days: IActivityDay[] }> = ({ days }) => {
  const [active, setActive] = useState<IActivityDay | null>(null);
  const weeks = useMemo(() => {
    if (!days.length) return [];
    const lead = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const cells: (IActivityDay | null)[] = [...Array(lead).fill(null), ...days];
    return Array.from({ length: Math.ceil(cells.length / 7) }, (_, week) => cells.slice(week * 7, week * 7 + 7));
  }, [days]);
  const activeDays = days.filter((day) => day.count > 0).length;

  return (
    <div>
      <div className="flex gap-1" role="img" aria-label={`Active on ${activeDays} of the last ${days.length} days`} onMouseLeave={() => setActive(null)}>
        {weeks.map((week, index) => {
          const first = week.find(Boolean);
          const previous = weeks[index - 1]?.find(Boolean);
          const month = first && monthFormat.format(new Date(`${first.date}T00:00:00Z`));
          const showMonth = month && (!previous || monthFormat.format(new Date(`${previous.date}T00:00:00Z`)) !== month);
          return (
            <div key={index} className="flex min-w-0 max-w-6 flex-1 flex-col gap-1">
              <span className="h-4 whitespace-nowrap text-xs font-semibold text-slate-500">{showMonth ? month : ''}</span>
              {Array.from({ length: 7 }, (_, row) => {
                const day = week[row];
                return day ? (
                  <span
                    key={row}
                    title={describe(day)}
                    onMouseEnter={() => setActive(day)}
                    className="heat-cell aspect-square rounded-[4px]"
                    style={{ backgroundColor: STEPS[levelOf(day.count)], '--i': index } as React.CSSProperties}
                  />
                ) : (
                  <span key={row} className="aspect-square" />
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs font-medium text-slate-600">
        <span aria-live="polite">{active ? describe(active) : `Active on ${activeDays} of the last ${days.length} days`}</span>
        <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
          Less
          {STEPS.map((step) => (
            <span key={step} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: step }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
};

export default ActivityHeatmap;
