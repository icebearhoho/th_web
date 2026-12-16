// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { Message } from './models/Message.js';
import { LIMITS } from './rateLimit.js';

vi.mock('./models/EvidenceReel.js', () => ({
  EvidenceReel: { findByIdAndUpdate: vi.fn(), find: vi.fn() },
}));
vi.mock('./models/Message.js', () => ({ Message: { create: vi.fn() } }));
vi.mock('firebase-admin/auth', () => ({
  getAuth: () => ({ verifyIdToken: vi.fn().mockRejectedValue(new Error('no')) }),
}));

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');

const wide = { windowMs: 60_000, limit: 1000 };
let server;
let baseUrl;

// Every test starts its own app, so every test gets fresh, empty counters.
const start = async (limits = {}) => {
  const app = createApp({ limits: { read: wide, endorse: wide, message: wide, ...limits } });
  await new Promise((done) => {
    server = app.listen(0, done);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
};

const endorse = () => fetch(`${baseUrl}/api/v2/reels/r1/endorse`, { method: 'PATCH' });
const list = () => fetch(`${baseUrl}/api/v2/reels`);
const postMessage = () => fetch(`${baseUrl}/api/v2/rooms/community-appeal-hub/messages`, { method: 'POST' });

beforeEach(() => {
  vi.mocked(EvidenceReel.findByIdAndUpdate).mockResolvedValue({ _id: 'r1', endorsements: 1 });
  vi.mocked(EvidenceReel.find).mockReturnValue({ sort: vi.fn().mockResolvedValue([]) });
});

afterEach(() => new Promise((done) => server.close(done)));

describe('rate limiting', () => {
  it('serves requests up to the limit, then answers 429 with JSON and Retry-After', async () => {
    await start({ endorse: { windowMs: 60_000, limit: 2 } });

    expect((await endorse()).status).toBe(200);
    expect((await endorse()).status).toBe(200);
    const blocked = await endorse();

    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: 'Too many requests' });
    expect(blocked.headers.get('retry-after')).not.toBeNull();
  });

  it('stops a blocked request before it reaches MongoDB', async () => {
    await start({ endorse: { windowMs: 60_000, limit: 1 } });

    await endorse();
    await endorse();
    await endorse();

    expect(EvidenceReel.findByIdAndUpdate).toHaveBeenCalledTimes(1);
  });

  it('keeps a separate bucket per route: reads and writes do not share a budget', async () => {
    await start({
      read: { windowMs: 60_000, limit: 2 },
      endorse: { windowMs: 60_000, limit: 5 },
    });

    expect((await list()).status).toBe(200);
    expect((await list()).status).toBe(200);
    expect((await list()).status).toBe(429);
    expect((await endorse()).status).toBe(200);
  });

  it('throttles unauthenticated message floods before the token check', async () => {
    await start({ message: { windowMs: 60_000, limit: 1 } });

    expect((await postMessage()).status).toBe(401);
    expect((await postMessage()).status).toBe(429);
    expect(Message.create).not.toHaveBeenCalled();
  });

  it('does not let one exhausted route block the others', async () => {
    await start({ message: { windowMs: 60_000, limit: 1 } });

    await postMessage();
    await postMessage();

    expect((await endorse()).status).toBe(200);
    expect((await list()).status).toBe(200);
  });
});

describe('default limits', () => {
  it('are one minute windows: 100 reads, 100 endorsements and 10 messages', () => {
    expect(LIMITS).toEqual({
      read: { windowMs: 60_000, limit: 100 },
      endorse: { windowMs: 60_000, limit: 100 },
      message: { windowMs: 60_000, limit: 10 },
    });
  });

  it('leave room for the 50 simultaneous endorsements of the stress test', () => {
    expect(LIMITS.endorse.limit).toBeGreaterThanOrEqual(50);
  });
});

describe('rate limit source rules', () => {
  it('app.js installs the limiters before the body parser and the routers', () => {
    const source = read('server/app.js');
    const limiter = source.indexOf('createRateLimiters');
    expect(limiter).toBeGreaterThan(-1);
    expect(limiter).toBeLessThan(source.indexOf('express.json'));
    expect(limiter).toBeLessThan(source.indexOf('app.use(reelsRouter)'));
  });
});
