import { z } from 'zod';

export type AuthorRole = 'Player' | 'Moderator' | 'Analyst' | 'Community';

export interface PostProps {
  _id: string;
  author: string;
  authorRole: AuthorRole;
  verified: boolean;
  matchTag: string;
  timestamp: string;
  caption: string;
  imageUrl?: string;
  imageAlt?: string;
  likes: number;
  verifications: number;
  shares: number;
  liked?: boolean;
  verifiedByMe?: boolean;
}

export interface StoryProps {
  _id: string;
  player: 'Himass' | 'TanVuu' | 'Moderator';
  title: string;
  matchCode: string;
  timestamp: string;
  severity: 'critical' | 'verified' | 'update';
  summary: string;
}

export interface EvidenceUploadPayload {
  caption: string;
  author: string;
  matchTag: string;
  file?: File | null;
}

export const postSchema: z.ZodType<PostProps> = z.object({
  _id: z.string().min(1),
  author: z.string().min(1),
  authorRole: z.enum(['Player', 'Moderator', 'Analyst', 'Community']),
  verified: z.boolean(),
  matchTag: z.string().min(1),
  timestamp: z.string().min(1),
  caption: z.string().min(1),
  imageUrl: z.string().optional(),
  imageAlt: z.string().optional(),
  likes: z.number().int().nonnegative(),
  verifications: z.number().int().nonnegative(),
  shares: z.number().int().nonnegative(),
  liked: z.boolean().optional(),
  verifiedByMe: z.boolean().optional(),
});
