import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('appReducer: active room', () => {
  it('starts in the Community Appeal Hub', () => {
    expect(initialState.activeRoom).toBe('community-appeal-hub');
  });

  it('SET_ROOM switches to the other room without touching other state', () => {
    const next = appReducer(initialState, { type: 'SET_ROOM', payload: 'hen-ho-nhung-khong-yeu' });
    expect(next.activeRoom).toBe('hen-ho-nhung-khong-yeu');
    expect(next.theme).toBe(initialState.theme);
    expect(initialState.activeRoom).toBe('community-appeal-hub');
  });

  it('ignores a room id that does not exist, returning the same state', () => {
    expect(appReducer(initialState, { type: 'SET_ROOM', payload: 'made-up-room' })).toBe(initialState);
  });

  it('returns the same state when the room is already active', () => {
    const payload = initialState.activeRoom;
    expect(appReducer(initialState, { type: 'SET_ROOM', payload })).toBe(initialState);
  });
});
