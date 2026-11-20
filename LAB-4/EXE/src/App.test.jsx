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
  // Keep this test FIRST: lazy() is cached at module level, so after the chunk has
  // loaded once, later renders never show the skeleton again.
  it('shows an accessible skeleton while the chunk loads, then the person', async () => {
    renderAt('/people/sp-1');

    const skeleton = screen.getByText('Loading person details…').closest('section');
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
    expect(skeleton).toHaveAttribute('aria-live', 'polite');

    const name = await screen.findByText('Name');
    expect(name.nextElementSibling).toHaveTextContent('Johann Goethe');
    expect(screen.queryByText('Loading person details…')).not.toBeInTheDocument();
  });

  it('renders the details as a definition list', async () => {
    renderAt('/people/sp-2');

    const role = await screen.findByText('Role');
    expect(role.tagName).toBe('DT');
    expect(role.nextElementSibling.tagName).toBe('DD');
    expect(role.nextElementSibling).toHaveTextContent('Theoretical Physicist');
  });

  it('renders a 404 alert for an unknown id', async () => {
    renderAt('/people/xyz');

    expect(await screen.findByRole('alert')).toHaveTextContent('404: Person Not Found');
  });

  it('shows the prompt, with no skeleton, on the home route', () => {
    renderAt('/');

    expect(screen.getByText('Select a person.')).toBeInTheDocument();
    expect(screen.queryByText('Loading person details…')).not.toBeInTheDocument();
  });
});