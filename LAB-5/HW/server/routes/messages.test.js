// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { Message } from '../models/Message.js';

const { verifyIdToken } = vi.hoisted(() => ({ verifyIdToken: vi.fn() }));

vi.mock('firebase-admin/auth', () => ({
  getAuth: () => ({ verifyIdToken }),
}));

vi.mock('../models/Message.js', () => ({
  Message: { create: vi.fn() },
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
  verifyIdToken.mockReset();
  vi.mocked(Message.create).mockReset();
});

const post = (roomId, body, token) =>
  fetch(`${baseUrl}/api/v2/rooms/${roomId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

describe('POST /api/v2/rooms/:roomId/messages (token guard)', () => {
  it('answers 401 without a token and never writes to MongoDB', async () => {
    const res = await post('community-appeal-hub', { text: 'hi' });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Missing token' });
    expect(Message.create).not.toHaveBeenCalled();
  });

  it('answers 401 for a token that fails verification and never writes', async () => {
    verifyIdToken.mockRejectedValue(new Error('forged'));
    const res = await post('community-appeal-hub', { text: 'hi' }, 'forged');

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'Unauthorized' });
    expect(Message.create).not.toHaveBeenCalled();
  });

  it('stores the message with identity taken from the verified token, and answers 201', async () => {
    verifyIdToken.mockResolvedValue({ uid: 'uid-123', name: 'Nhiem', email: 'n@example.com' });
    const saved = { _id: 'm1', roomId: 'community-appeal-hub', text: 'hi', senderName: 'Nhiem' };
    vi.mocked(Message.create).mockResolvedValue(saved);

    const res = await post('community-appeal-hub', { text: 'hi' }, 'good');

    expect(res.status).toBe(201);
    expect(await res.json()).toEqual(saved);
    expect(Message.create).toHaveBeenCalledWith({
      roomId: 'community-appeal-hub',
      senderUid: 'uid-123',
      senderName: 'Nhiem',
      role: 'user',
      text: 'hi',
    });
  });

  it('ignores senderUid, senderName and role sent by the client', async () => {
    verifyIdToken.mockResolvedValue({ uid: 'uid-123', name: 'Nhiem' });
    vi.mocked(Message.create).mockResolvedValue({ _id: 'm1' });

    await post('community-appeal-hub', { text: 'hi', senderUid: 'evil', senderName: 'Admin', role: 'admin' }, 'good');

    expect(Message.create).toHaveBeenCalledWith({
      roomId: 'community-appeal-hub',
      senderUid: 'uid-123',
      senderName: 'Nhiem',
      role: 'user',
      text: 'hi',
    });
  });

  it('falls back to the email, then to Anonymous, when the token has no name', async () => {
    vi.mocked(Message.create).mockResolvedValue({ _id: 'm1' });

    verifyIdToken.mockResolvedValue({ uid: 'u1', email: 'n@example.com' });
    await post('community-appeal-hub', { text: 'a' }, 'good');
    expect(vi.mocked(Message.create).mock.calls[0][0].senderName).toBe('n@example.com');

    verifyIdToken.mockResolvedValue({ uid: 'u2' });
    await post('community-appeal-hub', { text: 'b' }, 'good');
    expect(vi.mocked(Message.create).mock.calls[1][0].senderName).toBe('Anonymous');
  });

  it('answers 400 when Mongoose rejects the message (ValidationError)', async () => {
    verifyIdToken.mockResolvedValue({ uid: 'uid-123', name: 'Nhiem' });
    const error = new Error('Message validation failed');
    error.name = 'ValidationError';
    vi.mocked(Message.create).mockRejectedValue(error);

    const res = await post('community-appeal-hub', { text: '' }, 'good');

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid message' });
  });

  it('answers 500 JSON on an unexpected database failure and keeps serving', async () => {
    verifyIdToken.mockResolvedValue({ uid: 'uid-123', name: 'Nhiem' });
    vi.mocked(Message.create).mockRejectedValueOnce(new Error('db down'));

    const failed = await post('community-appeal-hub', { text: 'hi' }, 'good');
    expect(failed.status).toBe(500);
    expect(await failed.json()).toEqual({ error: 'Internal Server Error' });

    vi.mocked(Message.create).mockResolvedValue({ _id: 'm2' });
    expect((await post('community-appeal-hub', { text: 'again' }, 'good')).status).toBe(201);
  });
});

describe('messages route source rules', () => {
  it('guards the route with verifyFirebaseToken', () => {
    expect(read('server/routes/messages.js')).toMatch(/verifyFirebaseToken/);
  });

  it('relies on Express 5 async handling, with no try/catch', () => {
    expect(read('server/routes/messages.js')).not.toMatch(/\btry\b/);
  });
});

describe('malformed requests', () => {
  it('answers 400, not 500, when the JSON body cannot be parsed', async () => {
    const res = await fetch(`${baseUrl}/api/v2/rooms/community-appeal-hub/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"text": ',
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid JSON body' });
    expect(Message.create).not.toHaveBeenCalled();
  });
});
