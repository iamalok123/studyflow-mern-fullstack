import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';

// A page reload: module memory is gone, the tab's session storage is not.
const reload = async () => {
  vi.resetModules();
  return import('../src/lib/resource');
};
const never = () => new Promise<string>(() => {});

beforeEach(() => sessionStorage.clear());

describe('page data after a reload', () => {
  it('shows the last data at once while it refreshes', async () => {
    const before = await reload();
    await before.load({ key: 'dashboard', fetch: async () => 'last seen' });
    const after = await reload();
    const fetch = vi.fn(never);
    const { result } = renderHook(() => after.useResource({ key: 'dashboard', fetch }));
    expect(result.current.data).toBe('last seen');
    expect(result.current.isLoading).toBe(false);
    expect(fetch).toHaveBeenCalled();
  });

  it('keeps nothing once the account signs out', async () => {
    const before = await reload();
    await before.load({ key: 'dashboard', fetch: async () => 'private' });
    before.clearResources();
    const after = await reload();
    const { result } = renderHook(() => after.useResource({ key: 'dashboard', fetch: never }));
    expect(result.current.data).toBeUndefined();
  });
});
