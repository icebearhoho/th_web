import { describe, expect, it } from 'vitest';
import { filterClips } from './filterClips.js';

const clips = [
  { _id: 'a', player: 'Himass', stage: 'Stage 1' },
  { _id: 'b', player: 'TanVuu', stage: 'Stage 1' },
  { _id: 'c', player: 'Himass', stage: 'Stage 2' },
  { _id: 'd', player: 'TanVuu', stage: 'Stage 2' },
];
const ids = (list) => list.map((clip) => clip._id);

describe('filterClips', () => {
  it('returns every clip when both filters are "all"', () => {
    expect(ids(filterClips(clips, { player: 'all', stage: 'all' }))).toEqual(['a', 'b', 'c', 'd']);
  });

  it('filters by player', () => {
    expect(ids(filterClips(clips, { player: 'Himass', stage: 'all' }))).toEqual(['a', 'c']);
  });

  it('filters by stage', () => {
    expect(ids(filterClips(clips, { player: 'all', stage: 'Stage 2' }))).toEqual(['c', 'd']);
  });

  it('combines both filters', () => {
    expect(ids(filterClips(clips, { player: 'TanVuu', stage: 'Stage 2' }))).toEqual(['d']);
  });

  it('returns an empty list when nothing matches and never changes the input', () => {
    const input = Object.freeze([...clips]);
    expect(filterClips(input, { player: 'Nobody', stage: 'all' })).toEqual([]);
    expect(input).toHaveLength(4);
  });
});
