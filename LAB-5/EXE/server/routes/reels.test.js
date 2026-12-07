// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

vi.mock('../models/EvidenceReel.js', () => ({
  EvidenceReel: { findByIdAndUpdate: vi.fn(), find: vi.fn() },
}));

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');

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
});

const endorse = (id) => fetch(`${baseUrl}/api/v2/reels/${id}/endorse`, { method: 'PATCH' });

describe('PATCH /api/v2/reels/:id/endorse', () => {
  it('increments endorsements atomically with $inc and returns the updated reel', async () => {
    const updated = { _id: 'reel-1', title: 'Clip', endorsements: 8 };
    EvidenceReel.findByIdAndUpdate.mockResolvedValue(updated);

    const res = await endorse('reel-1');

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(updated);
    expect(EvidenceReel.findByIdAndUpdate).toHaveBeenCalledWith(
      'reel-1',
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
  });

  it('answers 404 when the reel does not exist', async () => {
    EvidenceReel.findByIdAndUpdate.mockResolvedValue(null);
    const res = await endorse('missing');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Reel not found' });
  });

  it('answers 400 for a malformed id (Mongoose CastError)', async () => {
    const error = new Error('Cast to ObjectId failed');
    error.name = 'CastError';
    EvidenceReel.findByIdAndUpdate.mockRejectedValue(error);
    const res = await endorse('not-an-id');
    expect(res.status).toBe(400);
  });

  it('turns a rejected promise into a 500 JSON error and keeps serving', async () => {
    EvidenceReel.findByIdAndUpdate.mockRejectedValueOnce(new Error('db down'));
    const failed = await endorse('reel-1');
    expect(failed.status).toBe(500);
    expect(await failed.json()).toEqual({ error: 'Internal Server Error' });

    EvidenceReel.findByIdAndUpdate.mockResolvedValue({ _id: 'reel-1', endorsements: 1 });
    const next = await endorse('reel-1');
    expect(next.status).toBe(200);
  });
});

describe('GET /api/v2/reels', () => {
  it('lists the reels oldest first so the feed order stays stable', async () => {
    const reels = [
      { _id: 'reel-1', title: 'A', endorsements: 2 },
      { _id: 'reel-2', title: 'B', endorsements: 0 },
    ];
    const sort = vi.fn().mockResolvedValue(reels);
    EvidenceReel.find.mockReturnValue({ sort });

    const res = await fetch(`${baseUrl}/api/v2/reels`);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(reels);
    expect(sort).toHaveBeenCalledWith({ createdAt: 1 });
  });

  it('turns a database failure into a 500 JSON error', async () => {
    EvidenceReel.find.mockReturnValue({ sort: vi.fn().mockRejectedValue(new Error('db down')) });
    const res = await fetch(`${baseUrl}/api/v2/reels`);
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'Internal Server Error' });
  });
});

describe('server source rules (slides 11 and 25)', () => {
  it('route never does read-modify-write (findById, ++ or save)', () => {
    const source = read('server/routes/reels.js');
    expect(source).not.toMatch(/findById\(/);
    expect(source).not.toMatch(/\.save\(/);
    expect(source).not.toMatch(/endorsements\s*(\+\+|\+=)/);
  });

  it('route relies on Express 5 async handling, with no try/catch', () => {
    expect(read('server/routes/reels.js')).not.toMatch(/\btry\b/);
  });

  it('server entry uses no obsolete Mongoose connection flags', () => {
    const source = read('server/server.js');
    expect(source).not.toMatch(/useNewUrlParser/);
    expect(source).not.toMatch(/useUnifiedTopology/);
    expect(source).toMatch(/process\.env\.MONGODB_URI/);
  });
});
