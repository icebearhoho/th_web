import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { detectImageMagicBytes } from './lib/magicBytes.ts';
import { MAX_UPLOAD_BYTES, verifyPresignedSignature } from './lib/signer.ts';
import { avatarUpload, validateAvatarMagicBytes } from './middleware/avatarUpload.ts';
import {
  createVerifyFirebaseToken,
  type TokenVerifier,
} from './middleware/verifyFirebaseToken.ts';
import { Post } from './models/Post.ts';
import { createMediaRouter } from './routes/media.ts';
import {
  createPostsRouter,
  type PostRepository,
  type StoredPostRecord,
} from './routes/posts.ts';

export type { PostRepository };

export interface CreateAppOptions {
  verifyToken?: TokenVerifier;
  postRepo?: PostRepository;
  signingSecret?: string;
  uploadBaseUrl?: string;
  cdnBaseUrl?: string;
  enableLocalStoragePut?: boolean;
}

const defaultPostRepository: PostRepository = {
  async listLatest(limit = 50): Promise<StoredPostRecord[]> {
    const docs = await Post.find().sort({ createdAt: -1 }).limit(limit).lean();
    return docs.map((doc) => ({
      _id: String(doc._id),
      authorUid: doc.authorUid,
      author: doc.author,
      authorRole: doc.authorRole,
      verified: doc.verified,
      matchTag: doc.matchTag,
      mediaUrl: doc.mediaUrl,
      caption: doc.caption,
      likes: doc.likes,
      verifications: doc.verifications,
      shares: doc.shares,
      createdAt: doc.createdAt instanceof Date ? doc.createdAt : new Date(),
    }));
  },

  async create(input): Promise<StoredPostRecord> {
    const doc = await Post.create({
      authorUid: input.authorUid,
      author: input.author,
      matchTag: input.matchTag,
      mediaUrl: input.mediaUrl,
      caption: input.caption,
    });
    return {
      _id: String(doc._id),
      authorUid: doc.authorUid,
      author: doc.author,
      authorRole: doc.authorRole,
      verified: doc.verified,
      matchTag: doc.matchTag,
      mediaUrl: doc.mediaUrl,
      caption: doc.caption,
      likes: doc.likes,
      verifications: doc.verifications,
      shares: doc.shares,
      createdAt: doc.createdAt instanceof Date ? doc.createdAt : new Date(),
    };
  },
};

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const verifyAuth = createVerifyFirebaseToken(options.verifyToken);
  const signingSecret =
    options.signingSecret ??
    process.env.MEDIA_SIGNING_SECRET ??
    process.env.R2_SECRET_ACCESS_KEY ??
    'dev-signing-secret';

  app.get('/api/v2/health', (_req, res) => {
    res.status(200).json({ ok: true, engine: 'express-5' });
  });

  app.use(
    '/api/v2/media',
    verifyAuth,
    createMediaRouter({
      signingSecret,
      uploadBaseUrl: options.uploadBaseUrl ?? process.env.R2_UPLOAD_BASE_URL,
      cdnBaseUrl: options.cdnBaseUrl ?? process.env.R2_PUBLIC_CDN_URL,
      enableLocalStoragePut: options.enableLocalStoragePut,
    }),
  );

  if (options.enableLocalStoragePut) {
    const objectBucket = new Map<string, { body: Buffer; contentType: string }>();

    app.put(
      '/api/v2/storage/put',
      express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: MAX_UPLOAD_BYTES }),
      (req: Request, res: Response) => {
        const objectKey = typeof req.query.key === 'string' ? req.query.key : '';
        const contentType = typeof req.query.contentType === 'string' ? req.query.contentType : '';
        const maxBytes = Number(req.query.maxBytes);
        const expiresAt = Number(req.query.expires);
        const signature = typeof req.query.signature === 'string' ? req.query.signature : '';

        const validSig = verifyPresignedSignature(
          { objectKey, contentType, maxBytes, expiresAt, signature },
          signingSecret,
        );
        if (!validSig) {
          res.status(403).json({ error: 'Invalid or expired presigned upload signature.' });
          return;
        }

        const body = req.body;
        if (!Buffer.isBuffer(body) || body.length === 0 || body.length > MAX_UPLOAD_BYTES) {
          res.status(400).json({ error: 'Empty or oversized binary payload.' });
          return;
        }

        const detected = detectImageMagicBytes(body);
        if (!detected || detected !== contentType) {
          res.status(400).json({ error: 'Binary magic bytes do not match signed ContentType.' });
          return;
        }

        objectBucket.set(objectKey, { body, contentType });
        res.status(200).json({ ok: true, objectKey, byteSize: body.length });
      },
    );

    app.get('/api/v2/storage/cdn/{*objectKey}', (req: Request, res: Response) => {
      const rawParam = (req.params as { objectKey?: string | string[] }).objectKey;
      const key = Array.isArray(rawParam) ? rawParam.join('/') : (rawParam ?? '');
      const item = objectBucket.get(key);
      if (!item) {
        res.status(404).json({ error: 'Media object not found.' });
        return;
      }
      res.setHeader('Content-Type', item.contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.status(200).send(item.body);
    });
  }

  app.use('/api/v2/posts', (req, res, next) => {
    if (req.method === 'GET') {
      next();
      return;
    }
    void verifyAuth(req, res, next);
  });
  app.use('/api/v2/posts', createPostsRouter(options.postRepo ?? defaultPostRepository));

  app.post(
    '/api/v2/avatar',
    verifyAuth,
    avatarUpload.single('avatar'),
    validateAvatarMagicBytes,
    (req: Request, res: Response) => {
      const detectedMime = req.file?.buffer ? detectImageMagicBytes(req.file.buffer) : null;
      res.status(200).json({
        ok: true,
        detectedMime,
        byteSize: req.file?.size ?? 0,
      });
    },
  );

  // Express 5 centralized error middleware (handles async rejections, Multer errors, and bad JSON).
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({ error: `Upload guardrail triggered: ${err.message}` });
      return;
    }

    if (
      typeof err === 'object' &&
      err !== null &&
      'type' in err &&
      (err as { type?: string }).type === 'entity.parse.failed'
    ) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }

    if (err instanceof Error && err.message.startsWith('Unsupported file MIME')) {
      res.status(400).json({ error: err.message });
      return;
    }

    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
