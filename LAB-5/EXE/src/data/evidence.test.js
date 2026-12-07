import { describe, expect, it } from 'vitest';
import { clips, queryClips } from './evidence.js';

describe('queryClips', () => {
  it('returns every clip when no player is given', () => {
    expect(queryClips()).toEqual(clips);
    expect(queryClips('')).toEqual(clips);
    expect(queryClips('   ')).toEqual(clips);
  });

  it('returns only the clips of the requested player', () => {
    const result = queryClips('Himass');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((clip) => clip.title.startsWith('Himass'))).toBe(true);
    expect(result).toHaveLength(clips.filter((clip) => clip.title.startsWith('Himass')).length);
  });

  it('ignores case and surrounding spaces', () => {
    expect(queryClips('  tanvuu ')).toEqual(queryClips('TanVuu'));
  });

  it('returns an empty list for an unknown player', () => {
    expect(queryClips('Nobody')).toEqual([]);
  });
});
