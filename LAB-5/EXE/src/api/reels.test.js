import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { endorseReel, fetchReels } from './reels.js';

const jsonResponse = (body, status = 200) =>
  Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchReels', () => {
  it('GETs /api/v2/reels and returns the parsed list', async () => {
    const reels = [{ _id: 'reel-1', title: 'A', endorsements: 3 }];
    fetchMock.mockReturnValue(jsonResponse(reels));

    await expect(fetchReels()).resolves.toEqual(reels);
    expect(fetchMock).toHaveBeenCalledWith('/api/v2/reels');
  });

  it('throws when the server answers with an error status', async () => {
    fetchMock.mockReturnValue(jsonResponse({ error: 'Internal Server Error' }, 500));
    await expect(fetchReels()).rejects.toThrow('500');
  });
});

describe('endorseReel', () => {
  it('PATCHes /api/v2/reels/:id/endorse and returns the updated reel', async () => {
    const updated = { _id: 'reel-1', endorsements: 4 };
    fetchMock.mockReturnValue(jsonResponse(updated));

    await expect(endorseReel('reel-1')).resolves.toEqual(updated);
    expect(fetchMock).toHaveBeenCalledWith('/api/v2/reels/reel-1/endorse', { method: 'PATCH' });
  });

  it('throws when the reel is missing (404)', async () => {
    fetchMock.mockReturnValue(jsonResponse({ error: 'Reel not found' }, 404));
    await expect(endorseReel('missing')).rejects.toThrow('404');
  });

  it('never sends the new count itself, so the server stays the only counter', async () => {
    fetchMock.mockReturnValue(jsonResponse({ _id: 'reel-1', endorsements: 1 }));
    await endorseReel('reel-1');
    const [, options] = fetchMock.mock.calls[0];
    expect(options).not.toHaveProperty('body');
  });
});
