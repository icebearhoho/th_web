export const initialState = {
  theme: 'dark',
  activeTab: 'reels',
  currentPage: 1,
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
    default:
      return state;
  }
}
