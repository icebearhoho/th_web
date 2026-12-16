import { describe, expect, it } from 'vitest';
import { calcZoneDelta, getBadgeState } from './telemetry.js';

describe('getBadgeState (slide 30 thresholds)', () => {
  it('is NOMINAL from 59.4 fps up', () => {
    expect(getBadgeState(60)).toBe('NOMINAL');
    expect(getBadgeState(59.4)).toBe('NOMINAL');
  });

  it('is MARGINAL from 55 fps up to just under 59.4', () => {
    expect(getBadgeState(59.39)).toBe('MARGINAL');
    expect(getBadgeState(55)).toBe('MARGINAL');
  });

  it('is DESYNC below 55 fps', () => {
    expect(getBadgeState(54.99)).toBe('DESYNC');
    expect(getBadgeState(0)).toBe('DESYNC');
  });
});

describe('calcZoneDelta', () => {
  const zone = { name: 'Zone A', baselineRecoilDeg: 12 };

  it('is the recoil minus the zone baseline, rounded to one decimal', () => {
    expect(calcZoneDelta(14.2, zone)).toBe(2.2);
  });

  it('is negative when the recoil is below the baseline', () => {
    expect(calcZoneDelta(10, zone)).toBe(-2);
  });

  it('is null when there is no zone to compare with', () => {
    expect(calcZoneDelta(14.2, undefined)).toBeNull();
    expect(calcZoneDelta(14.2, { name: 'Zone B' })).toBeNull();
  });
});
