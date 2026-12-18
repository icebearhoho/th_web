import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_MEDIA_BYTES,
  persistEvidencePost,
  requestPresignedUpload,
  uploadBinaryWithProgress,
  validateMediaFile,
} from './media';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('media.ts (3-step Presigned Direct Upload Architecture — Ex 1.1.1)', () => {
  it('validates allowed MIME types (jpeg, png, webp) and rejects >5MB or executable files', () => {
    const validPng = new File(['abc'], 'handcam.png', { type: 'image/png' });
    const badMime = new File(['elf'], 'payload.exe', { type: 'application/x-msdownload' });
    const oversized = new File([new Uint8Array(MAX_MEDIA_BYTES + 1)], 'huge.jpg', {
      type: 'image/jpeg',
    });

    expect(validateMediaFile(validPng).ok).toBe(true);
    expect(validateMediaFile(badMime).ok).toBe(false);
    expect(validateMediaFile(oversized).ok).toBe(false);
  });

  it('Step 1: requests a short-lived presigned URL from POST /api/v2/media/sign with Bearer token', async () => {
    const mockPresign = {
      uploadUrl: 'https://r2.example.com/bucket/clip.png?X-Amz-Signature=abc123',
      cdnUrl: 'https://cdn.example.com/evidence/clip.png',
      contentType: 'image/png',
      expiresIn: 180,
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockPresign,
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await requestPresignedUpload(
      { fileName: 'clip.png', contentType: 'image/png', byteSize: 4096 },
      'firebase-id-token-xyz',
    );

    expect(result).toEqual(mockPresign);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v2/media/sign',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Authorization: 'Bearer firebase-id-token-xyz',
        }),
      }),
    );
  });

  it('Step 2: streams binary directly to object storage via XMLHttpRequest and emits progress updates', async () => {
    const progressValues: number[] = [];
    let capturedMethod = '';
    let capturedUrl = '';
    const capturedHeaders: Record<string, string> = {};

    class MockXHR {
      status = 200;
      upload: { onprogress: ((e: ProgressEvent) => void) | null } = { onprogress: null };
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      open(method: string, url: string) {
        capturedMethod = method;
        capturedUrl = url;
      }

      setRequestHeader(name: string, value: string) {
        capturedHeaders[name] = value;
      }

      send(body: unknown) {
        expect(body).toBeInstanceOf(File);
        this.upload.onprogress?.({
          lengthComputable: true,
          loaded: 50,
          total: 100,
        } as ProgressEvent);
        this.upload.onprogress?.({
          lengthComputable: true,
          loaded: 100,
          total: 100,
        } as ProgressEvent);
        this.onload?.();
      }
    }

    vi.stubGlobal('XMLHttpRequest', MockXHR);

    const file = new File(['binary-img'], 'proof.webp', { type: 'image/webp' });
    await uploadBinaryWithProgress('https://r2.example.com/signed-put', file, (pct) => {
      progressValues.push(pct);
    });

    expect(capturedMethod).toBe('PUT');
    expect(capturedUrl).toBe('https://r2.example.com/signed-put');
    expect(capturedHeaders['Content-Type']).toBe('image/webp');
    expect(progressValues).toEqual([50, 100]);
  });

  it('Step 3: persists lightweight JSON metadata (immutable CDN URL only) to POST /api/v2/posts', async () => {
    const savedPost = {
      _id: 'dossier-cdn-1',
      author: 'Himass',
      authorRole: 'Player',
      verified: false,
      matchTag: 'PGC-R14',
      timestamp: '2026-12-18 15:20',
      caption: 'CDN-backed handcam frame proof',
      imageUrl: 'https://cdn.example.com/evidence/clip.png',
      likes: 0,
      verifications: 0,
      shares: 0,
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => savedPost,
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await persistEvidencePost(
      {
        caption: 'CDN-backed handcam frame proof',
        matchTag: 'PGC-R14',
        mediaUrl: 'https://cdn.example.com/evidence/clip.png',
      },
      'firebase-id-token-xyz',
    );

    expect(result).toEqual(savedPost);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/v2/posts');
    expect(init.method).toBe('POST');
    expect(typeof init.body).toBe('string');
    expect(JSON.parse(init.body as string)).toEqual({
      caption: 'CDN-backed handcam frame proof',
      matchTag: 'PGC-R14',
      mediaUrl: 'https://cdn.example.com/evidence/clip.png',
    });
  });

  it('source rules: zero GridFS dependencies and zero backend storage secret keys in client module', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/api/media.ts'), 'utf8');
    expect(source).not.toMatch(/gridfs-stream/i);
    expect(source).not.toMatch(/multer-gridfs-storage/i);
    expect(source).not.toMatch(/R2_SECRET_ACCESS_KEY/);
    expect(source).not.toMatch(/CLOUDINARY_API_SECRET/);
  });
});
