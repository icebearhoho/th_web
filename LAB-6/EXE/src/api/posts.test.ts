import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildEvidenceFormData, uploadEvidencePost } from './posts';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('posts API client (native FormData, zero manual boundary, zero postDat typo — Ex 0.2.1)', () => {
  it('builds a native browser FormData instance containing caption, author, matchTag and file', () => {
    const evidenceFile = new File(['frame-data'], 'handcam-pov.png', { type: 'image/png' });
    const formData = buildEvidenceFormData({
      caption: 'Round 14 frame-by-frame handcam sync proof',
      author: 'Himass_Analyst',
      matchTag: 'PGC-R14',
      file: evidenceFile,
    });

    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('caption')).toBe('Round 14 frame-by-frame handcam sync proof');
    expect(formData.get('author')).toBe('Himass_Analyst');
    expect(formData.get('matchTag')).toBe('PGC-R14');
    expect(formData.get('evidenceFile')).toBe(evidenceFile);
  });

  it('POSTs native FormData without manually setting Content-Type multipart boundary header', async () => {
    const createdPost = {
      _id: 'dossier-new-1',
      author: 'TanVuu_Mod',
      authorRole: 'Moderator',
      verified: true,
      matchTag: 'MATCH-09',
      timestamp: '2026-12-18T08:00:00Z',
      caption: 'Official match telemetry log uploaded',
      likes: 0,
      verifications: 1,
      shares: 0,
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => createdPost,
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await uploadEvidencePost({
      caption: 'Official match telemetry log uploaded',
      author: 'TanVuu_Mod',
      matchTag: 'MATCH-09',
      file: new File(['log'], 'telemetry.png', { type: 'image/png' }),
    });

    expect(result).toEqual(createdPost);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/posts');
    expect(init.method).toBe('POST');
    expect(init.body).toBeInstanceOf(FormData);
    // Browser must compute the multipart boundary automatically.
    const headers = init.headers as Record<string, string> | undefined;
    expect(headers?.['Content-Type']).toBeUndefined();
    expect(headers?.['content-type']).toBeUndefined();
  });

  it('throws a clear error when the upload endpoint responds with a non-OK status', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 413,
        statusText: 'Payload Too Large',
      }),
    );

    await expect(
      uploadEvidencePost({
        caption: 'Oversized file',
        author: 'Reviewer',
        matchTag: 'MATCH-01',
      }),
    ).rejects.toThrow(/413/);
  });

  it('source rules: forbids Node form-data package, manual multipart boundary, and legacy postDat typo', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/api/posts.ts'), 'utf8');
    expect(source).not.toMatch(/from ['"]form-data['"]/);
    expect(source).not.toMatch(/require\(['"]form-data['"]\)/);
    expect(source).not.toMatch(/multipart\/form-data/i);
    expect(source).not.toMatch(/\bpostDat\b/);
    expect(source).toMatch(/new FormData\(\)/);
  });
});
