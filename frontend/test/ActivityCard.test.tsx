import { describe, expect, it } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";
import ActivityCard from "../src/components/dashboard/ActivityCard";

const days = (counts: number[]) =>
  counts.map((count, index) => ({ date: `2026-12-${String(index + 20).padStart(2, "0")}`, count }));

describe("ActivityCard", () => {
  it("nudges you to study when today isn't done yet", () => {
    render(<ActivityCard activity={days([1, 1, 1, 0, 1, 1, 0])} streak={2} />);
    expect(screen.getByText(/study today to keep your streak/i)).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
  });

  it("says you're done once today counts", () => {
    render(<ActivityCard activity={days([0, 0, 0, 0, 0, 1, 1])} streak={2} />);
    expect(screen.getByText(/done for today/i)).toBeTruthy();
  });

  it("shows the best streak and names each day for screen readers", () => {
    render(<ActivityCard activity={days([1, 1, 1, 1, 0, 1, 0])} streak={1} />);
    expect(screen.getByText(/best: 4 days/i)).toBeTruthy();
    expect(screen.getAllByText(/studied|no activity/i)).toHaveLength(7);
  });

  it("invites a first session when there is no streak", () => {
    render(<ActivityCard activity={days([0, 0, 0, 0, 0, 0, 0])} streak={0} />);
    expect(screen.getByText(/start a streak today/i)).toBeTruthy();
  });
});
