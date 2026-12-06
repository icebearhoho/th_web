import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App.jsx';
import toggleSource from './components/ThemeToggle.jsx?raw';
import { clips } from './data/evidence.js';

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe('Evidence dashboard shell', () => {
  it('renders the page heading and a main landmark', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /JusticeForHimassTanVuu/ })
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('shows the first page of evidence clips', () => {
    render(<App />);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByText(clips[0].title)).toBeInTheDocument();
    expect(screen.queryByText(clips[6].title)).not.toBeInTheDocument();
  });

  it('moves to the next page through the provider state', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText(clips[6].title)).toBeInTheDocument();
    expect(screen.queryByText(clips[0].title)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
  });

  it('toggles the theme on the document element', () => {
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('keeps the current page when the theme changes', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
  });

  it('ThemeToggle reads only the dispatch context, never the state', () => {
    expect(toggleSource).toMatch(/useAppDispatch/);
    expect(toggleSource).not.toMatch(/useAppState/);
  });
});
