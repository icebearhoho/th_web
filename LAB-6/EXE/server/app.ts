import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { detectImageMagicBytes } from './lib/magicBytes';
import { avatarUpload, validateAvatarMagicBytes } from './middleware/avatarUpload';
import { createVerifyFirebaseToken, type TokenVerifier } from './middleware/verifyFirebaseToken';
import { Post } from './models/Post';
import { createMediaRouter } from './routes/media';
import { createPostsRouter, type PostRepository, type StoredPostRecord } from './routes/posts';

export type { PostRepository };

export interface CreateAppOptions {
  verifyToken?: TokenVerifier;
  postRepo?: PostRepository;
  signingSecret?: string;
  uploadBaseUrl?: string;
  cdnBaseUrl?: string;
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
  const uploadBaseUrl =
    options.uploadBaseUrl ??
    process.env.R2_UPLOAD_BASE_URL ??
    'https://r2.justice-himass-tanvuu.dev/upload';
  const cdnBaseUrl =
    options.cdnBaseUrl ??
    process.env.R2_PUBLIC_CDN_URL ??
    'https://cdn.justice-himass-tanvuu.dev';

  app.get('/api/v2/health', (_req, res) => {
    res.status(200).json({ ok: true, engine: 'express-5' });
  });

  app.use(
    '/api/v2/media',
    verifyAuth,
    createMediaRouter({ signingSecret, uploadBaseUrl, cdnBaseUrl }),
  );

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
