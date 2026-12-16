import { ROOM_IDS } from '../data/rooms.js';

export const initialState = {
  theme: 'dark',
  activeTab: 'reels',
  currentPage: 1,
  messages: [],
  filters: { player: 'all', stage: 'all' },
  appealDraft: null,
  activeRoom: 'community-appeal-hub',
};

// Pure: no side effects, no mutation, always a new object when something changes.
export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_PAGE':
      return { ...state, currentPage: action.payload };
    case 'APPEND_MESSAGE':
      // A broadcast can be delivered twice; the _id makes the append idempotent.
      if (state.messages.some((message) => message._id === action.payload._id)) {
        return state;
      }
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_FILTER':
      // A new filter changes how many pages exist, so the view goes back to page 1.
      return {
        ...state,
        currentPage: 1,
        filters: { ...state.filters, [action.payload.key]: action.payload.value },
      };
    case 'STAGE_APPEAL':
      // An agent only stages a draft; the human still edits and sends it.
      return { ...state, appealDraft: action.payload };
    case 'CLEAR_APPEAL':
      return { ...state, appealDraft: null };
    case 'SET_ROOM':
      // Only known rooms; the same room again changes nothing.
      if (!ROOM_IDS.includes(action.payload) || action.payload === state.activeRoom) return state;
      return { ...state, activeRoom: action.payload };
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };
    default:
      return state;
  }
}
