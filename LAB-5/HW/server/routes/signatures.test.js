// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

vi.mock('../models/EvidenceReel.js', () => ({
  EvidenceReel: { findByIdAndUpdate: vi.fn(), find: vi.fn(), findById: vi.fn(), exists: vi.fn() },
}));
vi.mock('../models/AppealSignature.js', () => ({ AppealSignature: { create: vi.fn() } }));
vi.mock('firebase-admin/auth', () => ({
  getAuth: () => ({
    verifyIdToken: async (token) => {
      if (token === 'token-a') return { uid: 'uid-a' };
      if (token === 'token-b') return { uid: 'uid-b' };
      throw new Error('invalid token');
    },
  }),
}));

let server;
let baseUrl;

beforeAll(async () => {
  await new Promise((done) => {
    server = createApp().listen(0, done);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(() => new Promise((done) => server.close(done)));

beforeEach(() => {
  vi.resetAllMocks();
  EvidenceReel.exists.mockResolvedValue({ _id: 'r1' });
  AppealSignature.create.mockResolvedValue({});
  EvidenceReel.findByIdAndUpdate.mockResolvedValue({ _id: 'r1', endorsements: 5 });
});

const sign = (id, token) =>
  fetch(`${baseUrl}/api/v2/reels/${id}/signatures`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

describe('POST /api/v2/reels/:id/signatures', () => {
  it('answers 401 without a valid token and touches neither collection', async () => {
    expect((await sign('r1')).status).toBe(401);
    expect((await sign('r1', 'forged')).status).toBe(401);
    expect(AppealSignature.create).not.toHaveBeenCalled();
    expect(EvidenceReel.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('stores the signature first, then does the atomic $inc, and returns the reel', async () => {
    const order = [];
    AppealSignature.create.mockImplementation(async () => order.push('create'));
    EvidenceReel.findByIdAndUpdate.mockImplementation(async () => {
      order.push('inc');
      return { _id: 'r1', endorsements: 5 };
    });

    const res = await sign('r1', 'token-a');

    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ _id: 'r1', endorsements: 5 });
    expect(order).toEqual(['create', 'inc']);
    expect(EvidenceReel.findByIdAndUpdate).toHaveBeenCalledWith(
      'r1',
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
  });

  it('saves a SHA-256 voterHash, the same for the same voter and different for another', async () => {
    await sign('r1', 'token-a');
    await sign('r1', 'token-a');
    await sign('r1', 'token-b');

    const hashes = AppealSignature.create.mock.calls.map(([doc]) => doc.voterHash);
    expect(hashes[0]).toMatch(/^[0-9a-f]{64}$/);
    expect(hashes[0]).toBe(hashes[1]);
    expect(hashes[2]).not.toBe(hashes[0]);
    expect(AppealSignature.create.mock.calls[0][0].reelId).toBe('r1');
    expect(JSON.stringify(AppealSignature.create.mock.calls)).not.toContain('uid-a');
  });

  it('answers 409 on a duplicate (E11000) and never increments the counter', async () => {
    AppealSignature.create.mockRejectedValue(Object.assign(new Error('E11000 duplicate key'), { code: 11000 }));

    const res = await sign('r1', 'token-a');

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: 'Already signed' });
    expect(EvidenceReel.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('answers 500 for any other database error and never increments', async () => {
    AppealSignature.create.mockRejectedValue(new Error('connection lost'));

    const res = await sign('r1', 'token-a');

    expect(res.status).toBe(500);
    expect(EvidenceReel.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('answers 404 for an unknown reel before storing any signature', async () => {
    EvidenceReel.exists.mockResolvedValue(null);

    const res = await sign('missing', 'token-a');

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Reel not found' });
    expect(AppealSignature.create).not.toHaveBeenCalled();
  });

  it('answers 400 for a malformed reel id', async () => {
    EvidenceReel.exists.mockRejectedValue(Object.assign(new Error('Cast'), { name: 'CastError' }));
    expect((await sign('not-an-id', 'token-a')).status).toBe(400);
  });

  it('shares the endorse rate limit bucket, so a flood is throttled', async () => {
    const limited = createApp({
      limits: {
        read: { windowMs: 60_000, limit: 1000 },
        endorse: { windowMs: 60_000, limit: 1 },
        message: { windowMs: 60_000, limit: 1000 },
      },
    });
    const small = await new Promise((done) => {
      const s = limited.listen(0, () => done(s));
    });
    const url = `http://127.0.0.1:${small.address().port}/api/v2/reels/r1/signatures`;
    const headers = { Authorization: 'Bearer token-a' };

    expect((await fetch(url, { method: 'POST', headers })).status).toBe(201);
    expect((await fetch(url, { method: 'POST', headers })).status).toBe(429);
    await new Promise((done) => small.close(done));
  });
});

describe('GET /api/v2/reels/:id/telemetry', () => {
  it('returns only fps, verticalRecoilDeg and syncOffsetMs', async () => {
    EvidenceReel.findById.mockResolvedValue({
      _id: 'r1',
      title: 'Clip',
      videoUrl: 'https://example.com/1.mp4',
      fps: 59.8,
      verticalRecoilDeg: 14.2,
      syncOffsetMs: 12,
    });

    const res = await fetch(`${baseUrl}/api/v2/reels/r1/telemetry`);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ fps: 59.8, verticalRecoilDeg: 14.2, syncOffsetMs: 12 });
  });

  it('answers 404 for an unknown reel', async () => {
    EvidenceReel.findById.mockResolvedValue(null);
    const res = await fetch(`${baseUrl}/api/v2/reels/missing/telemetry`);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Reel not found' });
  });
});
