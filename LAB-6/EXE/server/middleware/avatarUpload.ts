import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { detectImageMagicBytes } from '../lib/magicBytes.ts';
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES } from '../lib/signer.ts';

export const AVATAR_MAX_BYTES = MAX_UPLOAD_BYTES; // <= 5MB

// Requires multer >= 2.3.0 (GHSA-qvfw-j98x-7q72) for memory-buffered small avatar uploads.
export const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: AVATAR_MAX_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if ((ALLOWED_MIME_TYPES as readonly string[]).includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file MIME type. Allowed: image/jpeg, image/png, image/webp.'));
    }
  },
});

export function validateAvatarMagicBytes(req: Request, res: Response, next: NextFunction): void {
  if (!req.file?.buffer) {
    res.status(400).json({ error: 'Avatar image file is required.' });
    return;
  }

  const detected = detectImageMagicBytes(req.file.buffer);
  if (!detected) {
    res.status(400).json({
      error: 'Invalid image binary signature (magic bytes check failed).',
    });
    return;
  }

  next();
}
