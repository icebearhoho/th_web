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
  it('renders a nested route inside the shared layout (nav + Outlet)', () => {
    renderAt('/about');

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders the Home index route at "/"', () => {
    renderAt('/');

    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { name: 'Home' })).toBeInTheDocument();
    expect(within(main).queryByText('Select a person.')).not.toBeInTheDocument();
  });

  it('marks only the current NavLink as active (Home uses `end`)', () => {
    renderAt('/about');

    const nav = screen.getByRole('navigation');
    const about = within(nav).getByRole('link', { name: 'About' });
    const home = within(nav).getByRole('link', { name: 'Home' });

    expect(about).toHaveAttribute('aria-current', 'page');
    expect(about).toHaveClass('active');
    expect(home).not.toHaveAttribute('aria-current');
    expect(home).not.toHaveClass('active');
  });
});
