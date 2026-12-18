import { Router, type Response } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../middleware/verifyFirebaseToken.ts';

const createPostBodySchema = z.object({
  caption: z.string().trim().min(5, 'Caption must be at least 5 characters.').max(2000),
  matchTag: z.string().trim().min(2).max(120).default('PGC-R14'),
  mediaUrl: z.string().url('mediaUrl must be a valid CDN URL.'),
  author: z.string().trim().min(1).max(80).optional(),
});

export interface StoredPostRecord {
  _id: string;
  authorUid: string;
  author: string;
  authorRole: 'Player' | 'Moderator' | 'Analyst' | 'Community';
  verified: boolean;
  matchTag: string;
  mediaUrl: string;
  caption: string;
  likes: number;
  verifications: number;
  shares: number;
  createdAt: Date;
}

export interface CreatePostInput {
  authorUid: string;
  author: string;
  matchTag: string;
  mediaUrl: string;
  caption: string;
}

export interface PostRepository {
  listLatest: (limit?: number) => Promise<StoredPostRecord[]>;
  create: (input: CreatePostInput) => Promise<StoredPostRecord>;
}

function toFeedPost(record: StoredPostRecord) {
  return {
    _id: String(record._id),
    author: record.author,
    authorRole: record.authorRole,
    verified: record.verified,
    matchTag: record.matchTag,
    timestamp: record.createdAt.toISOString(),
    caption: record.caption,
    imageUrl: record.mediaUrl,
    likes: record.likes,
    verifications: record.verifications,
    shares: record.shares,
  };
}

export function createPostsRouter(repo: PostRepository): Router {
  const router = Router();

  // Express 5 automatically catches and forwards rejected promises to error middleware.
  router.get('/', async (_req, res: Response) => {
    const records = await repo.listLatest(50);
    res.status(200).json(records.map(toFeedPost));
  });

  router.post('/', async (req: AuthenticatedRequest, res: Response) => {
    const parsed = createPostBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid post metadata payload.',
      });
      return;
    }

    const authorUid = req.user?.uid;
    if (!authorUid) {
      res.status(401).json({ error: 'Authenticated user context missing.' });
      return;
    }

    const created = await repo.create({
      authorUid,
      author: parsed.data.author ?? req.user?.name ?? req.user?.email ?? 'Community_Investigator',
      matchTag: parsed.data.matchTag,
      mediaUrl: parsed.data.mediaUrl,
      caption: parsed.data.caption,
    });

    res.status(201).json(toFeedPost(created));
  });

  return router;
}
