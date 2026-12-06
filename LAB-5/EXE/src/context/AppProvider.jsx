import { useEffect, useReducer } from 'react';
import { AppDispatchContext, AppStateContext } from './AppContext.js';
import { appReducer, initialState } from './appReducer.js';

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // dataset.theme sync: binds the DOM attribute without remounting the contexts.
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
