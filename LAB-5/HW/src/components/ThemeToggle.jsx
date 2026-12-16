import { useAppDispatch } from '../context/AppContext.js';

// Dispatch-only consumer: it never subscribes to the state context,
// so a page change cannot re-render it.
export function ThemeToggle() {
  const dispatch = useAppDispatch();
  return (
    <button type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      Toggle theme
    </button>
  );
}
