// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectImageMagicBytes } from './magicBytes';
import { MAX_UPLOAD_BYTES, MAX_URL_EXPIRY_SECONDS, createPresignedUploadUrl } from './signer';
import { AVATAR_MAX_BYTES } from '../middleware/avatarUpload';

describe('Media upload security guardrails (magic bytes, signer <=300s, multer >=2.3.0 — Ex 1.2.1)', () => {
  it('validates genuine JPEG, PNG and WebP magic bytes and rejects spoofed executables', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const webpHeader = Buffer.from([
      0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);
    const exeSpoof = Buffer.from('MZ\x90\x00fake-png-executable');
    const htmlSpoof = Buffer.from('<script>alert(1)</script>');

    expect(detectImageMagicBytes(jpegHeader)).toBe('image/jpeg');
    expect(detectImageMagicBytes(pngHeader)).toBe('image/png');
    expect(detectImageMagicBytes(webpHeader)).toBe('image/webp');
    expect(detectImageMagicBytes(exeSpoof)).toBeNull();
    expect(detectImageMagicBytes(htmlSpoof)).toBeNull();
  });

  it('binds ContentType into cryptographic signature and enforces expiresIn <= 300s', () => {
    const signed = createPresignedUploadUrl(
      {
        authorUid: 'uid-himass',
        fileName: 'handcam.png',
        contentType: 'image/png',
        byteSize: 2048,
        expiresIn: 180,
      },
      {
        secret: 'server-only-test-secret',
        uploadBaseUrl: 'https://r2.example.com/upload',
        cdnBaseUrl: 'https://cdn.example.com',
      },
    );

    expect(signed.expiresIn).toBeLessThanOrEqual(MAX_URL_EXPIRY_SECONDS);
    expect(signed.contentType).toBe('image/png');
    expect(signed.uploadUrl).toContain('contentType=image%2Fpng');
    expect(signed.uploadUrl).toContain('signature=');
    expect(signed.cdnUrl).toMatch(/^https:\/\/cdn\.example\.com\/evidence\//);

    // Requesting expiry > 300s must fail closed
    expect(() =>
      createPresignedUploadUrl(
        {
          authorUid: 'uid-himass',
          fileName: 'handcam.png',
          contentType: 'image/png',
          byteSize: 2048,
          expiresIn: 600,
        },
        {
          secret: 'server-only-test-secret',
          uploadBaseUrl: 'https://r2.example.com/upload',
          cdnBaseUrl: 'https://cdn.example.com',
        },
      ),
    ).toThrow(/300/);
  });

  it('enforces multer >= 2.3.0 (GHSA-qvfw-j98x-7q72) and file size limit <= 5MB', () => {
    const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
    };
    const multerRange = pkg.dependencies.multer ?? '';
    const match = /(\d+)\.(\d+)/.exec(multerRange);
    expect(match).not.toBeNull();
    const major = Number(match?.[1] ?? 0);
    const minor = Number(match?.[2] ?? 0);
    expect(major > 2 || (major === 2 && minor >= 3)).toBe(true);
    expect(AVATAR_MAX_BYTES).toBeLessThanOrEqual(MAX_UPLOAD_BYTES);
    expect(MAX_UPLOAD_BYTES).toBe(5 * 1024 * 1024);
  });
});
