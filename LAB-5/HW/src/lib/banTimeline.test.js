import { describe, expect, it } from 'vitest';
import { banLogs } from '../data/banLogs.js';
import { compareTimeline } from './banTimeline.js';

const entries = [
  { event: 'Ban logged', bannedAt: '2026-09-23T10:00:05Z', proofAt: '2026-09-23T10:00:00Z' },
  { event: 'Second event', bannedAt: '2026-09-23T10:10:00Z', proofAt: '2026-09-23T10:10:00Z' },
];

describe('compareTimeline', () => {
  it('computes the gap in seconds between the ban log and the handcam proof', () => {
    const result = compareTimeline(entries);
    expect(result.entries.map((entry) => entry.deltaSeconds)).toEqual([5, 0]);
  });

  it('marks each entry within tolerance (default 1 second)', () => {
    const result = compareTimeline(entries);
    expect(result.entries.map((entry) => entry.withinTolerance)).toEqual([false, true]);
    expect(result.allWithinTolerance).toBe(false);
  });

  it('uses the tolerance it is given', () => {
    expect(compareTimeline(entries, 10).allWithinTolerance).toBe(true);
  });

  it('keeps the event names and does not change its input', () => {
    const input = Object.freeze(entries.map((entry) => Object.freeze({ ...entry })));
    const result = compareTimeline(input);
    expect(result.entries.map((entry) => entry.event)).toEqual(['Ban logged', 'Second event']);
  });
});

describe('sample ban log data', () => {
  it('is keyed by reel id and every entry has valid timestamps', () => {
    const ids = Object.keys(banLogs);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      for (const entry of banLogs[id]) {
        expect(Number.isNaN(Date.parse(entry.bannedAt))).toBe(false);
        expect(Number.isNaN(Date.parse(entry.proofAt))).toBe(false);
      }
    }
  });
});
