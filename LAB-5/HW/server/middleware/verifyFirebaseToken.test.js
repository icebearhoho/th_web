// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { verifyFirebaseToken } from './verifyFirebaseToken.js';

const { verifyIdToken } = vi.hoisted(() => ({ verifyIdToken: vi.fn() }));

vi.mock('firebase-admin/auth', () => ({
  getAuth: () => ({ verifyIdToken }),
}));

const source = readFileSync(
  resolve(process.cwd(), 'server/middleware/verifyFirebaseToken.js'),
  'utf8'
);

const makeRes = () => {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

let next;

beforeEach(() => {
  verifyIdToken.mockReset();
  next = vi.fn();
});

describe('verifyFirebaseToken', () => {
  it('answers 401 Missing token when there is no Authorization header', async () => {
    const res = makeRes();
    await verifyFirebaseToken({ headers: {} }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Missing token' });
    expect(next).not.toHaveBeenCalled();
    expect(verifyIdToken).not.toHaveBeenCalled();
  });

  it('answers 401 Missing token when the scheme is not Bearer', async () => {
    const res = makeRes();
    await verifyFirebaseToken({ headers: { authorization: 'Basic abc' } }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Missing token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('verifies the bearer token, attaches the decoded user and calls next()', async () => {
    const decoded = { uid: 'uid-123', name: 'Nhiem', email: 'n@example.com' };
    verifyIdToken.mockResolvedValue(decoded);
    const req = { headers: { authorization: 'Bearer good-token' } };
    const res = makeRes();

    await verifyFirebaseToken(req, res, next);

    expect(verifyIdToken).toHaveBeenCalledWith('good-token');
    expect(req.user).toBe(decoded);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('answers 401 Unauthorized when verification fails, and never calls next()', async () => {
    verifyIdToken.mockRejectedValue(new Error('auth/argument-error'));
    const req = { headers: { authorization: 'Bearer forged' } };
    const res = makeRes();

    await verifyFirebaseToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unauthorized' });
    expect(next).not.toHaveBeenCalled();
    expect(req.user).toBeUndefined();
  });

  it('rejects an empty bearer token with 401', async () => {
    verifyIdToken.mockRejectedValue(new Error('empty'));
    const res = makeRes();
    await verifyFirebaseToken({ headers: { authorization: 'Bearer ' } }, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe('verifyFirebaseToken source rules', () => {
  it('uses the modular firebase-admin entry points, not the v8-style namespace', () => {
    expect(source).toMatch(/from ['"]firebase-admin\/auth['"]/);
    expect(source).not.toMatch(/firebase\.auth\(/);
  });

  it('embeds no service-account key', () => {
    expect(source).not.toMatch(/BEGIN PRIVATE KEY/);
    expect(source).not.toMatch(/private_key/);
  });
});
