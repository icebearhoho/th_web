import { createHmac, randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { SupportedImageMime } from './magicBytes';

export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_URL_EXPIRY_SECONDS = 300; // <= 300s (5 min)

export const signRequestSchema = z.object({
  fileName: z.string().trim().min(1, 'fileName is required').max(255),
  contentType: z.enum(ALLOWED_MIME_TYPES, {
    error: 'Unsupported contentType. Allowed: image/jpeg, image/png, image/webp.',
  }),
  byteSize: z
    .number()
    .int()
    .positive('byteSize must be positive')
    .max(MAX_UPLOAD_BYTES, 'Payload exceeds 5MB limit.'),
  expiresIn: z
    .number()
    .int()
    .positive()
    .max(MAX_URL_EXPIRY_SECONDS, 'Presigned URL expiresIn must be <= 300 seconds.')
    .optional(),
});

export interface SignInput {
  authorUid: string;
  fileName: string;
  contentType: SupportedImageMime;
  byteSize: number;
  expiresIn?: number;
}

export interface SignerConfig {
  secret: string;
  uploadBaseUrl: string;
  cdnBaseUrl: string;
}

export interface SignedUploadPayload {
  uploadUrl: string;
  cdnUrl: string;
  objectKey: string;
  contentType: SupportedImageMime;
  expiresIn: number;
  expiresAt: number;
}

function sanitizeFileName(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'evidence.bin';
}

// Cryptographically binds objectKey, ContentType, byteSize and expiry (<= 300s).
export function createPresignedUploadUrl(
  input: SignInput,
  config: SignerConfig,
): SignedUploadPayload {
  const validated = signRequestSchema.parse({
    fileName: input.fileName,
    contentType: input.contentType,
    byteSize: input.byteSize,
    expiresIn: input.expiresIn,
  });

  const expiresIn = validated.expiresIn ?? 180;
  if (expiresIn > MAX_URL_EXPIRY_SECONDS) {
    throw new Error(`Presigned URL expiresIn cannot exceed ${MAX_URL_EXPIRY_SECONDS} seconds.`);
  }

  const expiresAt = Math.floor(Date.now() / 1000) + expiresIn;
  const safeName = sanitizeFileName(validated.fileName);
  const objectKey = `evidence/${input.authorUid}/${randomUUID()}-${safeName}`;

  const canonical = `${objectKey}|${validated.contentType}|${validated.byteSize}|${expiresAt}`;
  const signature = createHmac('sha256', config.secret).update(canonical).digest('hex');

  const uploadUrl = new URL(config.uploadBaseUrl);
  uploadUrl.searchParams.set('key', objectKey);
  uploadUrl.searchParams.set('contentType', validated.contentType);
  uploadUrl.searchParams.set('maxBytes', String(validated.byteSize));
  uploadUrl.searchParams.set('expires', String(expiresAt));
  uploadUrl.searchParams.set('signature', signature);

  const cdnBase = config.cdnBaseUrl.replace(/\/$/, '');
  const cdnUrl = `${cdnBase}/${objectKey}`;

  return {
    uploadUrl: uploadUrl.toString(),
    cdnUrl,
    objectKey,
    contentType: validated.contentType,
    expiresIn,
    expiresAt,
  };
}
