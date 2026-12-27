import { describe, it, expect, vi } from 'vitest';
import { warmApi } from '../src/lib/warmup';

describe('warmApi', () => {
  it('wakes the API once and does not repeat within a few minutes', () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    warmApi('https://api.example.test');
    warmApi('https://api.example.test');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example.test/api/health');
    expect(document.querySelector('link[rel="preconnect"][href="https://api.example.test"]')).not.toBeNull();
    vi.unstubAllGlobals();
  });
});
