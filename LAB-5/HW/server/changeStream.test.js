// @vitest-environment node
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startMessageStream } from './changeStream.js';
import { ROOM_IDS } from '../src/data/rooms.js';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');

const makeStream = () => {
  const stream = new EventEmitter();
  stream.close = vi.fn();
  return stream;
};

const insertChange = (overrides = {}) => ({
  operationType: 'insert',
  fullDocument: {
    _id: { toString: () => '665f00000000000000000001' },
    roomId: 'community-appeal-hub',
    senderUid: 'uid-123',
    senderName: 'Nhiem',
    role: 'user',
    text: 'hello room',
    createdAt: '2026-12-07T16:00:00.000Z',
    ...overrides,
  },
});

let streams;
let Message;
let pusher;
let logger;

beforeEach(() => {
  streams = [];
  Message = {
    watch: vi.fn(() => {
      const stream = makeStream();
      streams.push(stream);
      return stream;
    }),
  };
  pusher = { trigger: vi.fn().mockResolvedValue(undefined) };
  logger = { error: vi.fn() };
});

afterEach(() => {
  vi.useRealTimers();
});

describe('startMessageStream', () => {
  it('watches only insert events in the two known rooms', () => {
    startMessageStream({ Message, pusher, logger });
    expect(Message.watch).toHaveBeenCalledWith([
      { $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOM_IDS } } },
    ]);
  });

  it('broadcasts the inserted message to room-<roomId> as chat-message', () => {
    startMessageStream({ Message, pusher, logger });
    streams[0].emit('change', insertChange());

    expect(pusher.trigger).toHaveBeenCalledWith(
      'room-community-appeal-hub',
      'chat-message',
      expect.any(Object)
    );
  });

  it('sends the _id as a string so React can use it as a stable key', () => {
    startMessageStream({ Message, pusher, logger });
    streams[0].emit('change', insertChange());

    const payload = pusher.trigger.mock.calls[0][2];
    expect(payload._id).toBe('665f00000000000000000001');
    expect(typeof payload._id).toBe('string');
  });

  it('broadcasts only _id, text, senderName and createdAt (never senderUid)', () => {
    startMessageStream({ Message, pusher, logger });
    streams[0].emit('change', insertChange());

    expect(pusher.trigger.mock.calls[0][2]).toEqual({
      _id: '665f00000000000000000001',
      text: 'hello room',
      senderName: 'Nhiem',
      createdAt: '2026-12-07T16:00:00.000Z',
    });
  });

  it('logs a failed broadcast instead of crashing, and keeps broadcasting', async () => {
    pusher.trigger.mockRejectedValueOnce(new Error('pusher down'));
    startMessageStream({ Message, pusher, logger });

    streams[0].emit('change', insertChange());
    await vi.waitFor(() => expect(logger.error).toHaveBeenCalled());

    streams[0].emit('change', insertChange({ text: 'second' }));
    expect(pusher.trigger).toHaveBeenCalledTimes(2);
  });

  it('re-subscribes after a stream error', () => {
    vi.useFakeTimers();
    startMessageStream({ Message, pusher, logger, retryDelayMs: 500 });

    streams[0].emit('error', new Error('connection lost'));
    expect(logger.error).toHaveBeenCalled();
    expect(streams[0].close).toHaveBeenCalled();
    expect(Message.watch).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(500);
    expect(Message.watch).toHaveBeenCalledTimes(2);

    streams[1].emit('change', insertChange());
    expect(pusher.trigger).toHaveBeenCalledTimes(1);
  });

  it('close() stops the stream and cancels a pending re-subscription', () => {
    vi.useFakeTimers();
    const handle = startMessageStream({ Message, pusher, logger, retryDelayMs: 500 });

    streams[0].emit('error', new Error('connection lost'));
    handle.close();
    vi.advanceTimersByTime(5000);

    expect(Message.watch).toHaveBeenCalledTimes(1);
    expect(streams[0].close).toHaveBeenCalled();
  });
});

describe('server source rules (slide 14)', () => {
  it('changeStream.js matches the insert operation type', () => {
    expect(read('server/changeStream.js')).toMatch(/operationType:\s*'insert'/);
  });

  it('pusher.js loads its keys from process.env and hardcodes nothing', () => {
    const source = read('server/pusher.js');
    expect(source).toMatch(/process\.env\.PUSHER_APP_ID/);
    expect(source).toMatch(/process\.env\.PUSHER_SECRET/);
    expect(source).toMatch(/process\.env\.VITE_PUSHER_KEY/);
    expect(source).toMatch(/process\.env\.VITE_PUSHER_CLUSTER/);
    expect(source).toMatch(/useTLS:\s*true/);
    expect(source).not.toMatch(/(appId|secret|key):\s*['"`][^'"`]+['"`]/);
  });

  it('server.js initializes firebase-admin and starts the change stream', () => {
    const source = read('server/server.js');
    expect(source).toMatch(/initializeApp\(/);
    expect(source).toMatch(/process\.env\.VITE_FIREBASE_PROJECT_ID/);
    expect(source).toMatch(/startMessageStream\(/);
  });
});
