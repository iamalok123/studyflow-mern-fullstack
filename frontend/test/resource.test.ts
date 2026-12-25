import { describe, it, expect, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { clearResources, invalidate, load, mutate, useResource } from '../src/lib/resource';

describe('resource cache', () => {
  it('shares one request between simultaneous callers and serves fresh data from memory', async () => {
    const fetch = vi.fn().mockResolvedValue('a');
    await Promise.all([load({ key: 'k', fetch }), load({ key: 'k', fetch })]);
    await load({ key: 'k', fetch });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('retries after a failure instead of caching the error', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce('up');
    await expect(load({ key: 'k', fetch })).rejects.toThrow('down');
    await expect(load({ key: 'k', fetch })).resolves.toBe('up');
  });

  it('keeps showing old data while invalidated keys refetch', async () => {
    const fetch = vi.fn().mockResolvedValueOnce('old').mockResolvedValueOnce('new');
    const { result } = renderHook(() => useResource({ key: 'decks:doc:1', fetch }));
    await waitFor(() => expect(result.current.data).toBe('old'));
    act(() => invalidate('decks'));
    expect(result.current.data).toBe('old');
    expect(result.current.isLoading).toBe(false);
    await waitFor(() => expect(result.current.data).toBe('new'));
  });

  it("never stores a previous account's late response", async () => {
    let resolve!: (value: string) => void;
    const pending = load({ key: 'k', fetch: () => new Promise<string>((done) => (resolve = done)) });
    clearResources();
    resolve('someone else');
    await pending;
    const { result } = renderHook(() => useResource({ key: 'k', fetch: async () => 'mine' }));
    expect(result.current.data).toBeUndefined();
    await waitFor(() => expect(result.current.data).toBe('mine'));
  });

  it('does not let an older response undo an optimistic update', async () => {
    await load({ key: 'k', fetch: async () => [1, 2] });
    let resolve!: (value: number[]) => void;
    const slow = load({ key: 'k', fetch: () => new Promise<number[]>((done) => (resolve = done)) }, 0);
    mutate<number[]>('k', (current) => current.filter((item) => item !== 1));
    resolve([1, 2]);
    await slow;
    const { result } = renderHook(() => useResource({ key: 'k', fetch: async () => [2] }));
    expect(result.current.data).toEqual([2]);
  });
});
