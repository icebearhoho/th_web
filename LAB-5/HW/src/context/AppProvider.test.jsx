import { useEffect } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAppDispatch, useAppState } from './AppContext.js';
import { AppProvider } from './AppProvider.jsx';

const controlsCommitted = vi.fn();
const readerCommitted = vi.fn();

// Dispatch-only consumer: must not re-render when state changes.
function Controls() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    controlsCommitted(); // no deps: runs after every committed render
  });
  return (
    <button type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      Toggle theme
    </button>
  );
}

// State consumer: re-renders on every state change.
function Reader() {
  const { theme, activeTab } = useAppState();
  useEffect(() => {
    readerCommitted();
  });
  return <output>{`${theme}:${activeTab}`}</output>;
}

const renderApp = () =>
  render(
    <AppProvider>
      <Controls />
      <Reader />
    </AppProvider>
  );

beforeEach(() => {
  controlsCommitted.mockClear();
  readerCommitted.mockClear();
});

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('AppProvider', () => {
  it('gives consumers the initial state', () => {
    renderApp();
    expect(screen.getByRole('status')).toHaveTextContent('dark:reels');
  });

  it('updates state consumers when an action is dispatched', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(screen.getByRole('status')).toHaveTextContent('light:reels');
  });

  it('keeps document.documentElement.dataset.theme in sync with state.theme', () => {
    renderApp();
    expect(document.documentElement.dataset.theme).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('does not re-render a dispatch-only consumer when state changes', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(readerCommitted).toHaveBeenCalledTimes(2); // mount + update
    expect(controlsCommitted).toHaveBeenCalledTimes(1); // mount only
  });

  it('throws when the hooks are used outside the provider', () => {
    expect(() => render(<Reader />)).toThrow();
    expect(() => render(<Controls />)).toThrow();
  });
});
