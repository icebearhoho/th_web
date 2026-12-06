import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('appReducer', () => {
  it('starts on the dark theme, reels tab and page 1', () => {
    expect(initialState).toEqual({ theme: 'dark', activeTab: 'reels', currentPage: 1 });
  });

  it('TOGGLE_THEME flips dark to light and back', () => {
    const light = appReducer(initialState, { type: 'TOGGLE_THEME' });
    expect(light.theme).toBe('light');
    expect(appReducer(light, { type: 'TOGGLE_THEME' }).theme).toBe('dark');
  });

  it('SET_TAB stores the payload as activeTab', () => {
    const next = appReducer(initialState, { type: 'SET_TAB', payload: 'evidence' });
    expect(next.activeTab).toBe('evidence');
    expect(next.theme).toBe('dark');
  });

  it('SET_PAGE stores the payload as currentPage and keeps the rest', () => {
    const next = appReducer(initialState, { type: 'SET_PAGE', payload: 3 });
    expect(next.currentPage).toBe(3);
    expect(next.theme).toBe('dark');
    expect(next.activeTab).toBe('reels');
  });

  it('never mutates the previous state and returns a new object', () => {
    const frozen = Object.freeze({ ...initialState });
    const next = appReducer(frozen, { type: 'TOGGLE_THEME' });
    expect(next).not.toBe(frozen);
    expect(frozen.theme).toBe('dark');
    const paged = appReducer(frozen, { type: 'SET_PAGE', payload: 2 });
    expect(paged).not.toBe(frozen);
    expect(frozen.currentPage).toBe(1);
  });

  it('is pure: the same state and action always give an equal result', () => {
    const action = { type: 'SET_TAB', payload: 'evidence' };
    expect(appReducer(initialState, action)).toEqual(appReducer(initialState, action));
  });

  it('returns the same state object for an unknown action', () => {
    expect(appReducer(initialState, { type: 'UNKNOWN' })).toBe(initialState);
  });
});
