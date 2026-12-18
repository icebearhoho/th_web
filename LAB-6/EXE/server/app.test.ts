// @vitest-environment node
import { readFileSync } from 'node:fs';
import { type AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, type PostRepository } from './app';
import { MAX_UPLOAD_BYTES } from './lib/signer';

async function startTestServer(options: Parameters<typeof createApp>[0] = {}) {
  const app = createApp(options);
  const server = await new Promise<ReturnType<typeof app.listen>>((resolveServer) => {
    const srv = app.listen(0, '127.0.0.1', () => resolveServer(srv));
  });
  const port = (server.address() as AddressInfo).port;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise<void>((resolveClose, rejectClose) => {
        server.close((err) => (err ? rejectClose(err) : resolveClose()));
      }),
  };
}

let activeClose: (() => Promise<void>) | null = null;

afterEach(async () => {
  if (activeClose) {
    await activeClose();
    activeClose = null;
  }
});

describe('Express 5 Media Signing, Posts & Avatar Security API (Ex 1.2.2)', () => {
  it('returns 401 Unauthorized on POST /api/v2/media/sign when Bearer token is missing or invalid', async () => {
    const verifyToken = vi.fn().mockRejectedValue(new Error('Invalid Firebase token'));
    const srv = await startTestServer({ verifyToken });
    activeClose = srv.close;

    const noTokenRes = await fetch(`${srv.baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: 'a.png', contentType: 'image/png', byteSize: 1024 }),
    });
    expect(noTokenRes.status).toBe(401);

    const badTokenRes = await fetch(`${srv.baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer forged-token',
      },
      body: JSON.stringify({ fileName: 'a.png', contentType: 'image/png', byteSize: 1024 }),
    });
    expect(badTokenRes.status).toBe(401);
  });

  it('returns 400 Bad Request for payloads > 5MB or disallowed MIME types on POST /api/v2/media/sign', async () => {
    const verifyToken = vi.fn().mockResolvedValue({ uid: 'uid-himass', name: 'Himass' });
    const srv = await startTestServer({ verifyToken });
    activeClose = srv.close;

    const hugeRes = await fetch(`${srv.baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({
        fileName: 'huge.png',
        contentType: 'image/png',
        byteSize: MAX_UPLOAD_BYTES + 1,
      }),
    });
    expect(hugeRes.status).toBe(400);

    const badMimeRes = await fetch(`${srv.baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({
        fileName: 'exploit.svg',
        contentType: 'image/svg+xml',
        byteSize: 2048,
      }),
    });
    expect(badMimeRes.status).toBe(400);
  });

  it('returns 200 with a ContentType-bound, <=300s presigned URL for valid authenticated requests', async () => {
    const verifyToken = vi.fn().mockResolvedValue({ uid: 'uid-himass', name: 'Himass' });
    const srv = await startTestServer({
      verifyToken,
      signingSecret: 'unit-test-secret',
    });
    activeClose = srv.close;

    const res = await fetch(`${srv.baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({
        fileName: 'handcam.webp',
        contentType: 'image/webp',
        byteSize: 120_000,
      }),
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      uploadUrl: string;
      cdnUrl: string;
      contentType: string;
      expiresIn: number;
    };
    expect(body.contentType).toBe('image/webp');
    expect(body.expiresIn).toBeLessThanOrEqual(300);
    expect(body.uploadUrl).toContain('signature=');
    expect(body.cdnUrl).toContain('evidence/uid-himass/');
  });

  it('commits authenticated post metadata via POST /api/v2/posts and forwards async errors natively in Express 5', async () => {
    const verifyToken = vi.fn().mockResolvedValue({ uid: 'uid-tanvuu', name: 'TanVuu' });
    const postRepo: PostRepository = {
      listLatest: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({
        _id: 'mongo-id-1',
        authorUid: 'uid-tanvuu',
        author: 'TanVuu',
        authorRole: 'Community',
        verified: false,
        matchTag: 'PGC-R14',
        mediaUrl: 'https://cdn.example.com/evidence/clip.png',
        caption: 'Verified CDN evidence dossier',
        likes: 0,
        verifications: 0,
        shares: 0,
        createdAt: new Date('2026-12-18T08:00:00Z'),
      }),
    };

    const srv = await startTestServer({ verifyToken, postRepo });
    activeClose = srv.close;

    const createRes = await fetch(`${srv.baseUrl}/api/v2/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({
        caption: 'Verified CDN evidence dossier',
        matchTag: 'PGC-R14',
        mediaUrl: 'https://cdn.example.com/evidence/clip.png',
      }),
    });
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { _id: string; imageUrl: string };
    expect(created._id).toBe('mongo-id-1');
    expect(created.imageUrl).toBe('https://cdn.example.com/evidence/clip.png');

    // Simulate an unhandled async rejection: Express 5 must catch & forward to error middleware.
    vi.mocked(postRepo.create).mockRejectedValueOnce(new Error('Simulated DB outage'));
    const errRes = await fetch(`${srv.baseUrl}/api/v2/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({
        caption: 'Should trigger Express 5 native error middleware',
        matchTag: 'PGC-R14',
        mediaUrl: 'https://cdn.example.com/evidence/clip.png',
      }),
    });
    expect(errRes.status).toBe(500);
  });

  it('rejects spoofed executable masquerading as PNG on POST /api/v2/avatar and accepts valid PNG magic bytes', async () => {
    const verifyToken = vi.fn().mockResolvedValue({ uid: 'uid-himass', name: 'Himass' });
    const srv = await startTestServer({ verifyToken });
    activeClose = srv.close;

    const spoofForm = new FormData();
    spoofForm.append(
      'avatar',
      new Blob([Buffer.from('MZ\x90\x00not-a-real-png')], { type: 'image/png' }),
      'spoof.png',
    );
    const spoofRes = await fetch(`${srv.baseUrl}/api/v2/avatar`, {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-token' },
      body: spoofForm,
    });
    expect(spoofRes.status).toBe(400);

    const realPngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const validForm = new FormData();
    validForm.append('avatar', new Blob([realPngBytes], { type: 'image/png' }), 'avatar.png');
    const validRes = await fetch(`${srv.baseUrl}/api/v2/avatar`, {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-token' },
      body: validForm,
    });
    expect(validRes.status).toBe(200);
    const payload = (await validRes.json()) as { detectedMime: string };
    expect(payload.detectedMime).toBe('image/png');
  });

  it('source rules: Express 5 route handlers use native async/await without try/catch boilerplate', () => {
    const mediaRoute = readFileSync(resolve(process.cwd(), 'server/routes/media.ts'), 'utf8');
    const postsRoute = readFileSync(resolve(process.cwd(), 'server/routes/posts.ts'), 'utf8');
    expect(mediaRoute).not.toMatch(/\btry\s*\{/);
    expect(postsRoute).not.toMatch(/\btry\s*\{/);
  });
});
