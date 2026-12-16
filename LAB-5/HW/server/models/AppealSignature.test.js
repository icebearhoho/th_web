// @vitest-environment node
import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { AppealSignature } from './AppealSignature.js';

const reelId = new mongoose.Types.ObjectId();
const voterHash = 'a'.repeat(64);

describe('AppealSignature schema (HW1, slide 30)', () => {
  it('accepts a reelId and a voterHash', () => {
    expect(new AppealSignature({ reelId, voterHash }).validateSync()).toBeUndefined();
  });

  it('requires both reelId and voterHash', () => {
    const error = new AppealSignature({}).validateSync();
    expect(Object.keys(error.errors).sort()).toEqual(['reelId', 'voterHash']);
  });

  it('types reelId as an ObjectId reference to EvidenceReel', () => {
    const path = AppealSignature.schema.path('reelId');
    expect(path.instance).toBe('ObjectId');
    expect(path.options.ref).toBe('EvidenceReel');
  });

  it('has a compound unique index on { reelId, voterHash }, so one voter signs a reel once', () => {
    const unique = AppealSignature.schema
      .indexes()
      .find(([fields]) => fields.reelId === 1 && fields.voterHash === 1);
    expect(unique).toBeDefined();
    expect(unique[1].unique).toBe(true);
  });

  it('stores no raw identity: only the hash, never a uid or an ip field', () => {
    expect(AppealSignature.schema.path('uid')).toBeUndefined();
    expect(AppealSignature.schema.path('ip')).toBeUndefined();
  });
});
