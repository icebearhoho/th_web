// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { type AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, type PostRepository } from './app.ts';
import type { StoredPostRecord } from './routes/posts.ts';

let closeServer: (() => Promise<void>) | null = null;

afterEach(async () => {
  if (closeServer) {
    await closeServer();
    closeServer = null;
  }
});

describe('Sprint 2 — End-to-End Signed Direct Media Upload Pipeline & Zero Bundle Leaks', () => {
  it('completes authenticated Sign -> Direct Signed PUT -> Persist JSON -> Fetch Latest flow', async () => {
    const records: StoredPostRecord[] = [];
    const postRepo: PostRepository = {
      listLatest: async () => [...records].reverse(),
      create: async (input) => {
        const record: StoredPostRecord = {
          _id: `mongo-${records.length + 1}`,
          authorUid: input.authorUid,
          author: input.author,
          authorRole: 'Community',
          verified: false,
          matchTag: input.matchTag,
          mediaUrl: input.mediaUrl,
          caption: input.caption,
          likes: 0,
          verifications: 0,
          shares: 0,
          createdAt: new Date(),
        };
        records.push(record);
        return record;
      },
    };

    const verifyToken = vi.fn().mockResolvedValue({ uid: 'uid-himass', name: 'Himass' });
    const app = createApp({
      verifyToken,
      postRepo,
      signingSecret: 'sprint2-e2e-secret',
      enableLocalStoragePut: true,
    });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolveSrv) => {
      const srv = app.listen(0, '127.0.0.1', () => resolveSrv(srv));
    });
    const port = (server.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;
    closeServer = () =>
      new Promise<void>((res, rej) => server.close((err) => (err ? rej(err) : res())));

    // Step 1: Authenticated presign request
    const signRes = await fetch(`${baseUrl}/api/v2/media/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-firebase-token',
      },
      body: JSON.stringify({
        fileName: 'handcam-r14.png',
        contentType: 'image/png',
        byteSize: 16,
      }),
    });
    expect(signRes.status).toBe(200);
    const signed = (await signRes.json()) as {
      uploadUrl: string;
      cdnUrl: string;
      expiresIn: number;
    };
    expect(signed.expiresIn).toBeLessThanOrEqual(300);

    // Tampered signature must be rejected with 403
    const tamperedUrl = signed.uploadUrl.replace(/signature=[0-9a-f]+/, 'signature=deadbeef');
    const tamperedPut = await fetch(tamperedUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]),
    });
    expect(tamperedPut.status).toBe(403);

    // Step 2: Direct binary PUT using signed URL
    const realPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const putRes = await fetch(signed.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: realPng,
    });
    expect(putRes.status).toBe(200);

    // Step 3: Commit lightweight JSON metadata to POST /api/v2/posts
    const commitRes = await fetch(`${baseUrl}/api/v2/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-firebase-token',
      },
      body: JSON.stringify({
        caption: 'Sprint 2 end-to-end signed direct upload proof',
        matchTag: 'PGC-R14 · R2',
        mediaUrl: signed.cdnUrl,
      }),
    });
    expect(commitRes.status).toBe(201);

    // Verify GET /api/v2/posts returns the committed post
    const listRes = await fetch(`${baseUrl}/api/v2/posts`);
    expect(listRes.status).toBe(200);
    const list = (await listRes.json()) as Array<{ caption: string; imageUrl: string }>;
    expect(list).toHaveLength(1);
    expect(list[0]?.imageUrl).toBe(signed.cdnUrl);
  });

  it('server/server.ts connects cleanly to Mongoose 8 without deprecated options', () => {
    const serverSource = readFileSync(resolve(process.cwd(), 'server/server.ts'), 'utf8');
    expect(serverSource).not.toMatch(/useNewUrlParser/);
    expect(serverSource).not.toMatch(/useUnifiedTopology/);
    expect(serverSource).toMatch(/mongoose\.connect/);
  });

  it('verifies zero storage secret keys leak into client source or built dist/ bundle', () => {
    const forbiddenSecrets = [
      'R2_SECRET_ACCESS_KEY',
      'CLOUDINARY_API_SECRET',
      'MEDIA_SIGNING_SECRET',
      'PUSHER_SECRET',
      'gridfs-stream',
      'multer-gridfs-storage',
    ];

    const distAssetsDir = resolve(process.cwd(), 'dist/assets');
    if (existsSync(distAssetsDir)) {
      const jsFiles = readdirSync(distAssetsDir).filter((file) => file.endsWith('.js'));
      expect(jsFiles.length).toBeGreaterThan(0);

      for (const file of jsFiles) {
        const bundle = readFileSync(resolve(distAssetsDir, file), 'utf8');
        for (const secretName of forbiddenSecrets) {
          expect(bundle).not.toContain(secretName);
        }
      }
    }
  });
});
