import { z } from 'zod';
import { postSchema, type PostProps } from '../types/feed';

export const ALLOWED_MEDIA_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AllowedMediaMime = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];

export const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5MB

export interface PresignRequest {
  fileName: string;
  contentType: AllowedMediaMime;
  byteSize: number;
}

export interface PresignResponse {
  uploadUrl: string;
  cdnUrl: string;
  contentType: AllowedMediaMime;
  expiresIn: number;
}

export interface CommitPostPayload {
  caption: string;
  matchTag: string;
  mediaUrl: string;
  author?: string;
}

export const presignRequestSchema: z.ZodType<PresignRequest> = z.object({
  fileName: z.string().trim().min(1, 'File name is required.').max(255),
  contentType: z.enum(ALLOWED_MEDIA_MIME_TYPES, {
    error: 'Only JPEG, PNG, and WebP images are permitted.',
  }),
  byteSize: z
    .number()
    .int()
    .positive('File cannot be empty.')
    .max(MAX_MEDIA_BYTES, 'File size must not exceed 5MB.'),
});

export const presignResponseSchema: z.ZodType<PresignResponse> = z.object({
  uploadUrl: z.string().url(),
  cdnUrl: z.string().url(),
  contentType: z.enum(ALLOWED_MEDIA_MIME_TYPES),
  expiresIn: z.number().int().positive().max(300),
});

export type MediaValidationResult =
  | { ok: true; data: PresignRequest }
  | { ok: false; error: string };

export function validateMediaFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
): MediaValidationResult {
  const parsed = presignRequestSchema.safeParse({
    fileName: file.name,
    contentType: file.type,
    byteSize: file.size,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid media file.',
    };
  }

  return { ok: true, data: parsed.data };
}

// Step 1: Request a short-lived, ContentType-bound presigned URL from Express 5.
export async function requestPresignedUpload(
  request: PresignRequest,
  idToken: string,
  endpoint: string = '/api/v2/media/sign',
): Promise<PresignResponse> {
  const validated = presignRequestSchema.parse(request);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(validated),
  });

  if (!response.ok) {
    throw new Error(`Presign request failed with HTTP ${response.status}.`);
  }

  const rawBody: unknown = await response.json();
  return presignResponseSchema.parse(rawBody);
}

// Step 2: Stream the binary directly to object storage (R2/S3/Cloudinary), bypassing server RAM.
export function uploadBinaryWithProgress(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let lastPercent = -1;

    const emitProgress = (percent: number) => {
      if (percent !== lastPercent) {
        lastPercent = percent;
        onProgress?.(percent);
      }
    };

    xhr.open('PUT', uploadUrl);
    xhr.setRequestHeader('Content-Type', file.type);

    xhr.upload.onprogress = (event: ProgressEvent) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        emitProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        emitProgress(100);
        resolve();
      } else {
        reject(new Error(`Direct binary upload failed with HTTP ${xhr.status}.`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during direct binary upload.'));
    };

    xhr.send(file);
  });
}

// Step 3: Commit only the immutable CDN URL and post metadata as lightweight JSON.
export async function persistEvidencePost(
  payload: CommitPostPayload,
  idToken: string,
  endpoint: string = '/api/v2/posts',
): Promise<PostProps> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Metadata persistence failed with HTTP ${response.status}.`);
  }

  const rawBody: unknown = await response.json();
  return postSchema.parse(rawBody);
}
