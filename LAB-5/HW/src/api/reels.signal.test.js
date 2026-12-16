import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchReels } from './reels.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchReels with an AbortSignal', () => {
  it('passes the signal to fetch so the request can be cancelled', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);
    const { signal } = new AbortController();

    await fetchReels(signal);

    expect(fetchMock).toHaveBeenCalledWith('/api/v2/reels', { signal });
  });

  it('still calls fetch with just the url when no signal is given', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);

    await fetchReels();

    expect(fetchMock).toHaveBeenCalledWith('/api/v2/reels');
  });
});
