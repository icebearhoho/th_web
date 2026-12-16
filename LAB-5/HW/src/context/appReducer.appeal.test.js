import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('appReducer: appeal draft', () => {
  it('starts without a draft', () => {
    expect(initialState.appealDraft).toBeNull();
  });

  it('STAGE_APPEAL stores the draft and does not mutate the old state', () => {
    const draft = { reelId: 'reel-1', text: 'Handcam shows the ban came late' };
    const next = appReducer(initialState, { type: 'STAGE_APPEAL', payload: draft });

    expect(next.appealDraft).toEqual(draft);
    expect(next).not.toBe(initialState);
    expect(initialState.appealDraft).toBeNull();
  });

  it('CLEAR_APPEAL removes the draft', () => {
    const staged = appReducer(initialState, { type: 'STAGE_APPEAL', payload: { reelId: 'r', text: 't' } });
    expect(appReducer(staged, { type: 'CLEAR_APPEAL' }).appealDraft).toBeNull();
  });
});
