import { describe, expect, it } from 'vitest';
import { clips, players, stages } from './evidence.js';

describe('evidence filter data', () => {
  it('lists the two players', () => {
    expect(players).toEqual(['Himass', 'TanVuu']);
  });

  it('lists the tournament stages', () => {
    expect(stages.length).toBeGreaterThanOrEqual(2);
  });

  it('gives every clip a known player and stage, and keeps its title', () => {
    for (const clip of clips) {
      expect(players).toContain(clip.player);
      expect(stages).toContain(clip.stage);
      expect(clip.title).toContain(clip.player);
    }
  });

  it('has clips for every stage and both players, so no filter is a dead end', () => {
    for (const stage of stages) {
      expect(clips.some((clip) => clip.stage === stage)).toBe(true);
    }
    for (const player of players) {
      expect(clips.some((clip) => clip.player === player)).toBe(true);
    }
  });
});
