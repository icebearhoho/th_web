// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Post, postMongooseSchema } from './Post';

describe('Post Mongoose 8 Model (strict schema, timestamps, compound index — Ex 1.2.1)', () => {
  it('defines authorUid, mediaUrl, caption and enables explicit timestamps: true', () => {
    expect(postMongooseSchema.path('authorUid')).toBeDefined();
    expect(postMongooseSchema.path('mediaUrl')).toBeDefined();
    expect(postMongooseSchema.path('caption')).toBeDefined();
    expect(postMongooseSchema.get('timestamps')).toBe(true);
  });

  it('defines a compound index supporting .sort({ createdAt: -1 }) queries', () => {
    const indexes = postMongooseSchema.indexes();
    const hasCreatedAtDescIndex = indexes.some(([fields]) => fields.createdAt === -1);
    expect(hasCreatedAtDescIndex).toBe(true);
  });

  it('validates required fields and rejects missing authorUid or mediaUrl', () => {
    const invalid = new Post({ caption: 'Missing authorUid and mediaUrl' });
    const err = invalid.validateSync();
    expect(err?.errors.authorUid).toBeDefined();
    expect(err?.errors.mediaUrl).toBeDefined();

    const valid = new Post({
      authorUid: 'uid-himass-01',
      author: 'Himass',
      matchTag: 'PGC-R14',
      mediaUrl: 'https://cdn.justice-himass-tanvuu.dev/evidence/frame.png',
      caption: 'Verified 240fps handcam clip',
    });
    expect(valid.validateSync()).toBeUndefined();
  });

  it('source rules: zero deprecated connection flags or Mongoose 5 callbacks', () => {
    const source = readFileSync(resolve(process.cwd(), 'server/models/Post.ts'), 'utf8');
    expect(source).not.toMatch(/useNewUrlParser/);
    expect(source).not.toMatch(/useUnifiedTopology/);
    expect(source).not.toMatch(/gridfs-stream/i);
  });
});
