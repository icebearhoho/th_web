import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import source from './useRealtimeRoom.js?raw';
import { useRealtimeRoom } from './useRealtimeRoom.js';

const { PusherMock, client, channel } = vi.hoisted(() => {
  const channel = { bind: vi.fn(), unbind_all: vi.fn() };
  const client = {
    subscribe: vi.fn(() => channel),
    unsubscribe: vi.fn(),
    disconnect: vi.fn(),
  };
  const PusherMock = vi.fn(function Pusher() {
    return client;
  });
  return { PusherMock, client, channel };
});

vi.mock('pusher-js', () => ({ default: PusherMock }));

// The handler the hook registered with channel.bind('chat-message', handler).
const boundHandler = () => channel.bind.mock.calls.at(-1)[1];

beforeEach(() => {
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key');
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'ap1');
  PusherMock.mockClear();
  client.subscribe.mockClear();
  client.unsubscribe.mockClear();
  client.disconnect.mockClear();
  channel.bind.mockClear();
  channel.unbind_all.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('useRealtimeRoom connection', () => {
  it('opens one Pusher client with the key and cluster from import.meta.env', () => {
    renderHook(() => useRealtimeRoom('lobby', vi.fn()));
    expect(PusherMock).toHaveBeenCalledTimes(1);
    expect(PusherMock).toHaveBeenCalledWith('test-key', { cluster: 'ap1' });
  });

  it('subscribes to room-<roomId> and binds chat-message', () => {
    renderHook(() => useRealtimeRoom('lobby', vi.fn()));
    expect(client.subscribe).toHaveBeenCalledWith('room-lobby');
    expect(channel.bind).toHaveBeenCalledWith('chat-message', expect.any(Function));
  });

  it('forwards each incoming payload to onMessage', () => {
    const onMessage = vi.fn();
    renderHook(() => useRealtimeRoom('lobby', onMessage));
    boundHandler()({ _id: 'm1', text: 'hello' });
    expect(onMessage).toHaveBeenCalledWith({ _id: 'm1', text: 'hello' });
  });
});

describe('useRealtimeRoom leak fixes (slide 13)', () => {
  it('keeps the same socket when onMessage changes identity on re-render', () => {
    const { rerender } = renderHook(({ cb }) => useRealtimeRoom('lobby', cb), {
      initialProps: { cb: vi.fn() },
    });
    rerender({ cb: vi.fn() });
    rerender({ cb: vi.fn() });

    expect(PusherMock).toHaveBeenCalledTimes(1);
    expect(client.disconnect).not.toHaveBeenCalled();
  });

  it('delivers messages to the newest onMessage, never a stale one', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ cb }) => useRealtimeRoom('lobby', cb), {
      initialProps: { cb: first },
    });
    rerender({ cb: second });

    boundHandler()({ _id: 'm2', text: 'later' });

    expect(second).toHaveBeenCalledWith({ _id: 'm2', text: 'later' });
    expect(first).not.toHaveBeenCalled();
  });

  it('tears down the old socket and opens a new one when roomId changes', () => {
    const { rerender } = renderHook(({ room }) => useRealtimeRoom(room, vi.fn()), {
      initialProps: { room: 'room-a' },
    });
    rerender({ room: 'room-b' });

    expect(client.unsubscribe).toHaveBeenCalledWith('room-room-a');
    expect(client.disconnect).toHaveBeenCalledTimes(1);
    expect(PusherMock).toHaveBeenCalledTimes(2);
    expect(client.subscribe).toHaveBeenLastCalledWith('room-room-b');
  });

  it('cleans up on unmount: unbind_all, unsubscribe, then disconnect', () => {
    const { unmount } = renderHook(() => useRealtimeRoom('lobby', vi.fn()));
    unmount();

    expect(channel.unbind_all).toHaveBeenCalledTimes(1);
    expect(client.unsubscribe).toHaveBeenCalledWith('room-lobby');
    expect(client.disconnect).toHaveBeenCalledTimes(1);

    const order = (fn) => fn.mock.invocationCallOrder[0];
    expect(order(channel.unbind_all)).toBeLessThan(order(client.unsubscribe));
    expect(order(client.unsubscribe)).toBeLessThan(order(client.disconnect));
  });
});

describe('useRealtimeRoom source rules (slide 13)', () => {
  it('restricts the effect dependency array strictly to [roomId]', () => {
    expect(source).toMatch(/\},\s*\[roomId\]\s*\);/);
  });

  it('never puts message state in a dependency array', () => {
    expect(source).not.toMatch(/\[[^\]]*messages[^\]]*\]\s*\)/);
  });

  it('reads the keys from import.meta.env and hardcodes no credentials', () => {
    expect(source).toMatch(/import\.meta\.env\.VITE_PUSHER_KEY/);
    expect(source).toMatch(/import\.meta\.env\.VITE_PUSHER_CLUSTER/);
    expect(source).not.toMatch(/new Pusher\(\s*['"`]/);
    expect(source).not.toMatch(/cluster:\s*['"`]/);
  });
});
