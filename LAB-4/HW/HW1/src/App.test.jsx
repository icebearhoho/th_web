import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import '@testing-library/jest-dom/vitest';
import App from './App';

describe('HW1: Photo & Evidence Gallery SPA', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn(function () {
      this.open = true;
    });
    HTMLDialogElement.prototype.close = vi.fn(function () {
      this.open = false;
    });
  });

  it('filters evidence items by category via useSearchParams', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('article')).toHaveLength(6);

    fireEvent.click(screen.getByRole('button', { name: 'network' }));
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('opens native <dialog> lightbox when deep-linked with ?photoId=ev-01', () => {
    render(
      <MemoryRouter initialEntries={['/?photoId=ev-01']}>
        <App />
      </MemoryRouter>
    );

    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Close lightbox' })).toBeInTheDocument();
  });
});
