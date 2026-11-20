import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App.jsx';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe('Exercise 1.2 — Router v7 layout', () => {
  it('wraps a nested route in the shared layout (banner, navigation, main)', () => {
    renderAt('/about');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders the Home index route with a link for every person', () => {
    renderAt('/');

    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { name: 'Home' })).toBeInTheDocument();
    expect(within(main).getAllByRole('link')).toHaveLength(7);
  });

  it('marks only the current NavLink as active (Home uses `end`)', () => {
    renderAt('/about');

    const nav = screen.getByRole('navigation', { name: 'Main' });
    const about = within(nav).getByRole('link', { name: 'About' });
    const home = within(nav).getByRole('link', { name: 'Home' });

    expect(about).toHaveAttribute('aria-current', 'page');
    expect(about).toHaveClass('active-link');
    expect(home).not.toHaveAttribute('aria-current');
    expect(home).toHaveClass('link');
  });

  it('keeps the layout and shows a 404 alert for an unknown path', () => {
    renderAt('/does-not-exist');

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('404: Page Not Found');
  });
});