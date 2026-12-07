export const initialState = {
  theme: 'dark',
  activeTab: 'reels',
  currentPage: 1,
  messages: [],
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
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };
    default:
      return state;
  }
}
