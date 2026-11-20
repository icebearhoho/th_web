import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from './App.jsx';
import { people } from './data/people.js';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe('Exercise 1.2.2 — master-detail directory', () => {
  it('shows a sidebar link for every person', () => {
    renderAt('/people');

    const sidebar = screen.getByRole('navigation', { name: 'People' });
    expect(within(sidebar).getAllByRole('link')).toHaveLength(people.length);
  });

  it('marks only the selected person as active', async () => {
    renderAt('/people/sp-2');

    const sidebar = screen.getByRole('navigation', { name: 'People' });
    const einstein = within(sidebar).getByRole('link', { name: 'Albert Einstein' });
    const newton = within(sidebar).getByRole('link', { name: 'Isaac Newton' });

    expect(einstein).toHaveAttribute('aria-current', 'page');
    expect(einstein).toHaveClass('active-link');
    expect(newton).not.toHaveAttribute('aria-current');
    expect(newton).toHaveClass('link');

    // let the lazy chunk finish so React does not warn about updates outside act()
    await waitFor(() =>
      expect(screen.queryByText('Loading person details…')).not.toBeInTheDocument()
    );
  });

  it('shows the selected person as a definition list', async () => {
    renderAt('/people/sp-2');

    const name = await screen.findByText('Name');
    expect(name.tagName).toBe('DT');
    expect(name.nextElementSibling).toHaveTextContent('Albert Einstein');
    expect(screen.getByText('Role').nextElementSibling).toHaveTextContent(
      'Theoretical Physicist'
    );
  });

  it('shows a 404 alert for an unknown id and keeps the sidebar', async () => {
    renderAt('/people/xyz');

    expect(await screen.findByRole('alert')).toHaveTextContent('404: Person Not Found');
    expect(screen.getByRole('navigation', { name: 'People' })).toBeInTheDocument();
  });
});