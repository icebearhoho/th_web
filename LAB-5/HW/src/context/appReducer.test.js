import { describe, expect, it } from 'vitest';
import { appReducer, initialState } from './appReducer.js';

describe('appReducer', () => {
  it('starts on the dark theme, reels tab, page 1, an empty chat, no filters, no appeal draft and the first room', () => {
    expect(initialState).toEqual({
      theme: 'dark',
      activeTab: 'reels',
      currentPage: 1,
      messages: [],
      filters: { player: 'all', stage: 'all' },
      appealDraft: null,
      activeRoom: 'community-appeal-hub',
    });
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

  describe('APPEND_MESSAGE', () => {
    const first = { _id: 'm1', text: 'hello', senderName: 'Ana', createdAt: '2026-12-07T10:00:00Z' };
    const second = { _id: 'm2', text: 'again', senderName: 'Bao', createdAt: '2026-12-07T10:01:00Z' };

    it('adds the payload to the end of messages and keeps the rest', () => {
      const one = appReducer(initialState, { type: 'APPEND_MESSAGE', payload: first });
      const two = appReducer(one, { type: 'APPEND_MESSAGE', payload: second });
      expect(two.messages).toEqual([first, second]);
      expect(two.theme).toBe('dark');
      expect(two.activeTab).toBe('reels');
    });

    it('does not mutate the previous state or its array', () => {
      const frozen = Object.freeze({ ...initialState, messages: Object.freeze([first]) });
      const next = appReducer(frozen, { type: 'APPEND_MESSAGE', payload: second });
      expect(next).not.toBe(frozen);
      expect(next.messages).not.toBe(frozen.messages);
      expect(frozen.messages).toEqual([first]);
    });

    it('ignores a message whose _id is already stored (a re-delivered broadcast)', () => {
      const one = appReducer(initialState, { type: 'APPEND_MESSAGE', payload: first });
      const again = appReducer(one, { type: 'APPEND_MESSAGE', payload: { ...first } });
      expect(again).toBe(one);
      expect(again.messages).toHaveLength(1);
    });
  });

  describe('CLEAR_MESSAGES', () => {
    it('empties the chat, so switching rooms never shows the old room', () => {
      const withOne = appReducer(initialState, {
        type: 'APPEND_MESSAGE',
        payload: { _id: 'm1', text: 'hello' },
      });
      expect(appReducer(withOne, { type: 'CLEAR_MESSAGES' }).messages).toEqual([]);
    });
  });

  describe('SET_FILTER', () => {
    it('sets one filter and keeps the other', () => {
      const next = appReducer(initialState, { type: 'SET_FILTER', payload: { key: 'player', value: 'Himass' } });
      expect(next.filters).toEqual({ player: 'Himass', stage: 'all' });
      const both = appReducer(next, { type: 'SET_FILTER', payload: { key: 'stage', value: 'Stage 2' } });
      expect(both.filters).toEqual({ player: 'Himass', stage: 'Stage 2' });
    });

    it('goes back to page 1, so a filter never leaves you on a page that no longer exists', () => {
      const onPage3 = { ...initialState, currentPage: 3 };
      const next = appReducer(onPage3, { type: 'SET_FILTER', payload: { key: 'player', value: 'TanVuu' } });
      expect(next.currentPage).toBe(1);
    });

    it('does not mutate the previous state or its filters', () => {
      const frozen = Object.freeze({ ...initialState, filters: Object.freeze({ player: 'all', stage: 'all' }) });
      const next = appReducer(frozen, { type: 'SET_FILTER', payload: { key: 'stage', value: 'Stage 1' } });
      expect(next).not.toBe(frozen);
      expect(frozen.filters.stage).toBe('all');
    });
  });
});
