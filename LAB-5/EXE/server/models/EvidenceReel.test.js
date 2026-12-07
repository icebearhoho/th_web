// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EvidenceReel } from './EvidenceReel.js';

const valid = {
  title: '  Himass handcam POV 01  ',
  videoUrl: 'https://example.com/1.mp4',
  verticalRecoilDeg: 14.2,
};

describe('EvidenceReel schema', () => {
  it('accepts a valid reel and applies defaults (endorsements 0, fps 60)', () => {
    const reel = new EvidenceReel(valid);
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.endorsements).toBe(0);
    expect(reel.fps).toBe(60);
  });

  it('types endorsements as a Number, not the legacy String likes', () => {
    expect(EvidenceReel.schema.path('endorsements').instance).toBe('Number');
    expect(EvidenceReel.schema.path('likes')).toBeUndefined();
  });

  it('rejects negative endorsements (min: 0)', () => {
    const error = new EvidenceReel({ ...valid, endorsements: -1 }).validateSync();
    expect(error.errors.endorsements).toBeDefined();
  });

  it('requires title, videoUrl and verticalRecoilDeg', () => {
    const error = new EvidenceReel({}).validateSync();
    expect(Object.keys(error.errors).sort()).toEqual(['title', 'verticalRecoilDeg', 'videoUrl']);
  });

  it('trims the title', () => {
    expect(new EvidenceReel(valid).title).toBe('Himass handcam POV 01');
  });

  it('adds createdAt and updatedAt timestamps', () => {
    expect(EvidenceReel.schema.options.timestamps).toBe(true);
  });

  it('declares the compound index { createdAt: -1, endorsements: -1 }', () => {
    const [fields] = EvidenceReel.schema
      .indexes()
      .find(([f]) => f.createdAt === -1 && f.endorsements === -1);
    expect(fields).toEqual({ createdAt: -1, endorsements: -1 });
  });
});
