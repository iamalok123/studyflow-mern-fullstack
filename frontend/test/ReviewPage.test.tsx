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
const card = (n: number, extra: Record<string, unknown> = {}) => ({ _id: `c${n}`, setId: 's', setTitle: 'Biology', question: `Q${n}?`, answer: `A${n}`, difficulty: 'Medium', isStarred: false, reviewCount: 0, repetition: 0, interval: 0, easeFactor: 2.5, ...extra });
const open = async (cards: any[], totalDue = cards.length) => {
  service.getDueCards.mockResolvedValue({ data: { cards, totalDue } });
  render(<MemoryRouter><ReviewPage /></MemoryRouter>);
};
/** Opens the page and starts a review with the default options. */
const start = async (cards: any[], totalDue = cards.length) => {
  await open(cards, totalDue);
  fireEvent.click(await screen.findByRole('button', { name: /start review/i }));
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
    await open([]);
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

  it('explains the review and lists what is due before starting', async () => {
    await open([card(1), card(2), card(3, { setId: 't', setTitle: 'Chemistry' })]);
    expect(await screen.findByText(/how daily review works/i)).toBeDefined();
    expect(screen.getByText('3 cards due')).toBeDefined();
    expect(screen.getByRole('button', { name: /Biology.*2/ })).toBeDefined();
    expect(screen.getByRole('button', { name: /Chemistry.*1/ })).toBeDefined();
    expect(screen.queryByText('Q1?')).toBeNull();
  });

  it('limits the session to the chosen number of cards', async () => {
    await open(Array.from({ length: 12 }, (_, i) => card(i + 1)));
    fireEvent.click(await screen.findByRole('radio', { name: '10 cards' }));
    fireEvent.click(screen.getByRole('button', { name: /start review/i }));
    expect(await screen.findByText('Card 1 of 10')).toBeDefined();
  });

  it('reviews only the chosen deck', async () => {
    await open([card(1), card(2, { setId: 't', setTitle: 'Chemistry' })]);
    fireEvent.click(await screen.findByRole('button', { name: /Chemistry/ }));
    fireEvent.click(screen.getByRole('button', { name: /start review/i }));
    expect(await screen.findByText('Q2?')).toBeDefined();
    expect(screen.getByText('Card 1 of 1')).toBeDefined();
  });

  it('can review starred cards only', async () => {
    await open([card(1), card(2, { isStarred: true })]);
    fireEvent.click(await screen.findByRole('switch', { name: /starred only/i }));
    fireEvent.click(screen.getByRole('button', { name: /start review/i }));
    expect(await screen.findByText('Q2?')).toBeDefined();
    expect(screen.getByText('Card 1 of 1')).toBeDefined();
  });

  it('ends a session early and shows what was done', async () => {
    await start([card(1), card(2), card(3)]);
    await screen.findByText('Q1?');
    answer('3');
    await screen.findByText('Q2?');
    fireEvent.click(screen.getByRole('button', { name: /end session/i }));
    expect(await screen.findByText('Review complete')).toBeDefined();
    expect(screen.getByText(/1 answer rated/)).toBeDefined();
  });

  it('previews the intervals the server schedules', () => {
    expect(nextIntervalDays('easy', { repetition: 0 })).toBe(1);
    expect(nextIntervalDays('good', { repetition: 1, interval: 1 })).toBe(6);
    expect(nextIntervalDays('good', { repetition: 2, interval: 6, easeFactor: 2.5 })).toBe(15);
    expect(nextIntervalDays('again', { repetition: 5, interval: 90 })).toBe(1);
  });
});
