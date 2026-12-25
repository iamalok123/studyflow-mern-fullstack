import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ReviewPage from '../src/pages/Review/ReviewPage';
import flashcardService from '../src/services/flashcardService';
import { nextIntervalDays } from '../src/lib/study';

vi.mock('../src/services/flashcardService', () => ({
  default: { getDueCards: vi.fn(), reviewFlashcard: vi.fn(), toggleStar: vi.fn() },
}));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const service = flashcardService as any;
const card = (n: number) => ({ _id: `c${n}`, setId: 's', setTitle: 'Biology', question: `Q${n}?`, answer: `A${n}`, difficulty: 'Medium', isStarred: false, reviewCount: 0, repetition: 0, interval: 0, easeFactor: 2.5 });
const start = async (cards: any[], totalDue = cards.length) => {
  service.getDueCards.mockResolvedValue({ data: { cards, totalDue } });
  render(<MemoryRouter><ReviewPage /></MemoryRouter>);
};
const answer = (key: string) => {
  fireEvent.keyDown(window, { code: 'Space' });
  fireEvent.keyDown(window, { key });
};

describe('Daily Review', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    service.reviewFlashcard.mockResolvedValue({});
  });

  it('says so when nothing is due', async () => {
    await start([]);
    expect(await screen.findByText(/all caught up/i)).toBeDefined();
  });

  it('needs the answer shown before rating, then finishes with a summary', async () => {
    await start([card(1), card(2)]);
    await screen.findByText('Q1?');
    fireEvent.keyDown(window, { key: '3' });
    expect(service.reviewFlashcard).not.toHaveBeenCalled();

    answer('3');
    expect(service.reviewFlashcard).toHaveBeenCalledWith('c1', { rating: 'good' });
    await screen.findByText('Q2?');
    answer('4');
    expect(await screen.findByText('Review complete')).toBeDefined();
  });

  it('brings a card rated Again back in the same session', async () => {
    await start([card(1), card(2)]);
    await screen.findByText('Q1?');
    answer('1');
    await screen.findByText('Q2?');
    answer('3');
    expect(await screen.findByText('Q1?')).toBeDefined();
  });

  it('puts the card back when saving fails', async () => {
    service.reviewFlashcard.mockRejectedValueOnce({ error: 'offline' });
    await start([card(1)]);
    await screen.findByText('Q1?');
    answer('3');
    await waitFor(() => expect(screen.getByText('Q1?')).toBeDefined());
    expect(screen.queryByText('Review complete')).toBeNull();
  });

  it('previews the intervals the server schedules', () => {
    expect(nextIntervalDays('easy', { repetition: 0 })).toBe(1);
    expect(nextIntervalDays('good', { repetition: 1, interval: 1 })).toBe(6);
    expect(nextIntervalDays('good', { repetition: 2, interval: 6, easeFactor: 2.5 })).toBe(15);
    expect(nextIntervalDays('again', { repetition: 5, interval: 90 })).toBe(1);
  });
});
