// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EvidenceReel } from './EvidenceReel.js';

describe('EvidenceReel telemetry fields (HW1)', () => {
  it('stores syncOffsetMs as a Number that defaults to 0', () => {
    expect(EvidenceReel.schema.path('syncOffsetMs').instance).toBe('Number');
    const reel = new EvidenceReel({
      title: 'Himass handcam POV 01',
      videoUrl: 'https://example.com/1.mp4',
      verticalRecoilDeg: 14.2,
    });
    expect(reel.syncOffsetMs).toBe(0);
  });
});
