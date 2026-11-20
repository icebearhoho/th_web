import { render, screen } from '@testing-library/react';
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

describe('Exercise 1.1 — lazy PersonDetail route', () => {
  // Must stay first: React.lazy caches the module after its first load.
  it('shows an accessible skeleton while the chunk loads, then the page', async () => {
    renderAt('/people/sp-1');

    const loading = screen.getByText('Loading person details…');
    const skeleton = loading.closest('section');
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
    expect(skeleton).toHaveAttribute('aria-live', 'polite');

    const name = await screen.findByText('Name');
    expect(name.nextElementSibling).toHaveTextContent('Johann Goethe');
    expect(screen.queryByText('Loading person details…')).not.toBeInTheDocument();
  });

  it('does not load or show the skeleton on a route without PersonDetail', () => {
    renderAt('/');

    expect(screen.queryByText('Loading person details…')).not.toBeInTheDocument();
  });
});