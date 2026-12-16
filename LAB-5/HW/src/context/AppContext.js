import { createContext, useContext } from 'react';

// Plain JS on purpose: the provider JSX lives in AppProvider.jsx.
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);

export const useAppState = () => {
  const state = useContext(AppStateContext);
  if (state === null) {
    throw new Error('useAppState must be used inside <AppProvider>');
  }
  return state;
};

export const useAppDispatch = () => {
  const dispatch = useContext(AppDispatchContext);
  if (dispatch === null) {
    throw new Error('useAppDispatch must be used inside <AppProvider>');
  }
  return dispatch;
};
