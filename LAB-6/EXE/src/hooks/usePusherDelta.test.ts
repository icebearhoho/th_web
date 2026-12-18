import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PostProps } from '../types/feed';
import { mergePostDelta, usePusherDelta } from './usePusherDelta';

const bindSpy = vi.fn();
const unbindAllSpy = vi.fn();
const subscribeSpy = vi.fn(() => ({
  bind: bindSpy,
  unbind_all: unbindAllSpy,
}));
const unsubscribeSpy = vi.fn();
const disconnectSpy = vi.fn();

const pusherInstances: unknown[] = [];

vi.mock('pusher-js', () => ({
  default: class MockPusher {
    key: string;
    options: Record<string, unknown>;
    subscribe = subscribeSpy;
    unsubscribe = unsubscribeSpy;
    disconnect = disconnectSpy;

    constructor(key: string, options: Record<string, unknown>) {
      this.key = key;
      this.options = options;
      pusherInstances.push(this);
    }
  },
}));

const basePost: PostProps = {
  _id: 'post-1',
  author: 'Himass',
  authorRole: 'Player',
  verified: true,
  matchTag: 'PGC-R12',
  timestamp: '2026-12-18T07:00:00Z',
  caption: 'Original handcam clip',
  likes: 12,
  verifications: 4,
  shares: 2,
};

afterEach(() => {
  pusherInstances.length = 0;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('mergePostDelta (_id deduplication prepend — Ex 0.2.1)', () => {
  it('prepends a brand-new incoming post without mutating the existing array', () => {
    const incoming: PostProps = { ...basePost, _id: 'post-2', caption: 'New delta dossier' };
    const existing = [basePost];

    const merged = mergePostDelta(existing, incoming);

    expect(merged.map((p) => p._id)).toEqual(['post-2', 'post-1']);
    expect(existing).toHaveLength(1);
  });

  it('deduplicates when an incoming delta matches an existing _id', () => {
    const updated: PostProps = { ...basePost, likes: 99 };
    const merged = mergePostDelta([basePost], updated);

    expect(merged).toHaveLength(1);
    expect(merged[0]?.likes).toBe(99);
  });
});

describe('usePusherDelta (delta sync & strict teardown — Ex 0.2.1)', () => {
  it('subscribes once, merges incoming delta without refetching /posts, and cleans up on unmount', () => {
    vi.stubEnv('VITE_PUSHER_KEY', 'test-pusher-key');
    vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1');

    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    let boundHandler: ((payload: unknown) => void) | null = null;
    bindSpy.mockImplementation((_event: string, cb: (payload: unknown) => void) => {
      boundHandler = cb;
    });

    const onDelta = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ handler }) =>
        usePusherDelta({
          channelName: 'evidence-feed',
          eventName: 'post-created',
          onDelta: handler,
        }),
      { initialProps: { handler: onDelta } },
    );

    expect(pusherInstances).toHaveLength(1);
    expect(subscribeSpy).toHaveBeenCalledWith('evidence-feed');
    expect(bindSpy).toHaveBeenCalledWith('post-created', expect.any(Function));

    // Changing callback identity must NOT reconnect the Pusher socket.
    const nextOnDelta = vi.fn();
    rerender({ handler: nextOnDelta });
    expect(pusherInstances).toHaveLength(1);

    const incoming: PostProps = { ...basePost, _id: 'post-live-99', caption: 'Live Pusher delta' };
    act(() => {
      boundHandler?.(incoming);
    });

    expect(nextOnDelta).toHaveBeenCalledWith(incoming);
    // Must never trigger a full /posts refetch on real-time events.
    expect(fetchSpy).not.toHaveBeenCalled();

    unmount();
    expect(unbindAllSpy).toHaveBeenCalledTimes(1);
    expect(unsubscribeSpy).toHaveBeenCalledWith('evidence-feed');
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
  });

  it('source rules: enforces channel.unbind_all() and pusher.disconnect() cleanup', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/hooks/usePusherDelta.ts'), 'utf8');
    expect(source).toMatch(/channel\.unbind_all\(\)/);
    expect(source).toMatch(/disconnect\(\)/);
    expect(source).not.toMatch(/fetch\(/);
  });
});
