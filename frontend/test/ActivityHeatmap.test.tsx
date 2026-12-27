import { describe, it, expect } from 'vitest';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ActivityHeatmap from '../src/components/ui/ActivityHeatmap';

/** A year of UTC days ending 2026-12-27, with activity on the given offsets from the end. */
const year = (active: Record<number, number>) =>
  Array.from({ length: 365 }, (_, index) => {
    const day = new Date(Date.UTC(2026, 11, 27));
    day.setUTCDate(day.getUTCDate() - (364 - index));
    return { date: day.toISOString().slice(0, 10), count: active[364 - index] ?? 0 };
  });

describe('ActivityHeatmap', () => {
  it('draws one cell per day', () => {
    const { container } = render(<ActivityHeatmap days={year({})} />);
    expect(container.querySelectorAll('[data-day]')).toHaveLength(365);
  });

  it('sums up the year beside the grid', () => {
    // Active today, yesterday and the day before (a 3-day run), plus one busy day a month ago.
    render(<ActivityHeatmap days={year({ 0: 1, 1: 2, 2: 1, 30: 7 })} />);
    expect(screen.getByText('Active days').nextElementSibling?.textContent).toBe('4');
    expect(screen.getByText('Longest run').nextElementSibling?.textContent).toBe('3 days');
    expect(screen.getByText('Busiest day').nextElementSibling?.textContent).toBe('7');
    expect(screen.getByText('Last 7 days').nextElementSibling?.textContent).toBe('4');
  });

  it('names the day under the pointer', () => {
    const { container } = render(<ActivityHeatmap days={year({ 0: 2 })} />);
    fireEvent.mouseOver(container.querySelector('[data-day="2026-12-27"]')!);
    expect(screen.getByText('Sun, Dec 27: 2 activities')).toBeDefined();
  });
});
