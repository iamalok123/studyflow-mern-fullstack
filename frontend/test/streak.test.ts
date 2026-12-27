import { describe, expect, it } from "vitest";
import { streakSummary } from "../src/components/dashboard/activity";

const days = (counts: number[]) =>
  counts.map((count, index) => ({ date: `2026-12-${String(index + 1).padStart(2, "0")}`, count }));

describe("streakSummary", () => {
  it("shows the last seven days, oldest first, with today last", () => {
    const summary = streakSummary(days([1, 0, 0, 2, 0, 1, 1, 0, 3]), 1);
    expect(summary.week.map((day) => day.date)).toEqual([
      "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
    ]);
    expect(summary.week.map((day) => day.studied)).toEqual([false, true, false, true, true, false, true]);
  });

  it("knows whether today is done", () => {
    expect(streakSummary(days([1, 1, 0]), 2).studiedToday).toBe(false);
    expect(streakSummary(days([1, 1, 4]), 3).studiedToday).toBe(true);
  });

  it("finds the best run in the history", () => {
    const summary = streakSummary(days([1, 1, 1, 1, 0, 1, 1]), 2);
    expect(summary.current).toBe(2);
    expect(summary.best).toBe(4);
  });

  it("never reports a best below the current streak", () => {
    // The server counts further back than the history it sends.
    expect(streakSummary(days([1, 1, 1]), 40).best).toBe(40);
  });

  it("copes with no history", () => {
    expect(streakSummary([], 0)).toEqual({ current: 0, best: 0, week: [], studiedToday: false });
  });
});
