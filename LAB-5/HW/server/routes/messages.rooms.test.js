// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { Message } from '../models/Message.js';

const { verifyIdToken } = vi.hoisted(() => ({ verifyIdToken: vi.fn() }));

vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ verifyIdToken }) }));
vi.mock('../models/Message.js', () => ({ Message: { create: vi.fn() } }));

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
  verifyIdToken.mockReset().mockResolvedValue({ uid: 'u1', name: 'Nhiem' });
  vi.mocked(Message.create).mockReset().mockResolvedValue({ _id: 'm1' });
});

const post = (roomId, token = 'good') =>
  fetch(`${baseUrl}/api/v2/rooms/${roomId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ text: 'hi' }),
  });

describe('POST /api/v2/rooms/:roomId/messages (known rooms only)', () => {
  it.each(['community-appeal-hub', 'hen-ho-nhung-khong-yeu'])('accepts the %s room', async (roomId) => {
    const res = await post(roomId);
    expect(res.status).toBe(201);
    expect(Message.create).toHaveBeenCalledWith(expect.objectContaining({ roomId }));
  });

  it('answers 404 for an unknown room and stores nothing', async () => {
    const res = await post('made-up-room');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Unknown room' });
    expect(Message.create).not.toHaveBeenCalled();
  });

  it('still answers 401 first when the token is missing, even for an unknown room', async () => {
    verifyIdToken.mockRejectedValue(new Error('bad token'));
    const res = await post('made-up-room', 'forged');
    expect(res.status).toBe(401);
  });

  it('messages.js takes the room list from src/data/rooms.js', () => {
    const source = readFileSync(resolve(process.cwd(), 'server/routes/messages.js'), 'utf8');
    expect(source).toContain('rooms.js');
  });
});
