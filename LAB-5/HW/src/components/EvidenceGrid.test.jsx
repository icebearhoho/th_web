import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import source from './EvidenceGrid.jsx?raw';
import { EvidenceGrid } from './EvidenceGrid.jsx';

const clips = Array.from({ length: 14 }, (_, i) => ({
  _id: `clip-${i + 1}`,
  title: `Clip ${i + 1}`,
}));

const noop = () => {};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('EvidenceGrid derived pagination', () => {
  it('renders only the first 6 clips on page 1 (default pageSize)', () => {
    render(<EvidenceGrid clips={clips} page={1} onPageChange={noop} />);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByText('Clip 1')).toBeInTheDocument();
    expect(screen.getByText('Clip 6')).toBeInTheDocument();
    expect(screen.queryByText('Clip 7')).not.toBeInTheDocument();
  });

  it('renders the next slice on page 2', () => {
    render(<EvidenceGrid clips={clips} page={2} onPageChange={noop} />);
    expect(screen.getByText('Clip 7')).toBeInTheDocument();
    expect(screen.getByText('Clip 12')).toBeInTheDocument();
    expect(screen.queryByText('Clip 6')).not.toBeInTheDocument();
  });

  it('renders a partial last page', () => {
    render(<EvidenceGrid clips={clips} page={3} onPageChange={noop} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText('Clip 13')).toBeInTheDocument();
    expect(screen.getByText('Clip 14')).toBeInTheDocument();
  });

  it('honours a custom pageSize', () => {
    render(<EvidenceGrid clips={clips} page={2} pageSize={5} onPageChange={noop} />);
    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(screen.getByText('Clip 6')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
  });

  it('derives the slice in the same render when the page prop changes', () => {
    const { rerender } = render(<EvidenceGrid clips={clips} page={1} onPageChange={noop} />);
    rerender(<EvidenceGrid clips={clips} page={2} onPageChange={noop} />);
    expect(screen.getByText('Clip 7')).toBeInTheDocument();
    expect(screen.queryByText('Clip 1')).not.toBeInTheDocument();
  });

  it('shows "Page 1 of 1" and no cards for an empty list', () => {
    render(<EvidenceGrid clips={[]} page={1} onPageChange={noop} />);
    expect(screen.queryAllByRole('article')).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of 1');
  });

  it('disables Previous on the first page and Next on the last page', () => {
    const { rerender } = render(<EvidenceGrid clips={clips} page={1} onPageChange={noop} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    rerender(<EvidenceGrid clips={clips} page={3} onPageChange={noop} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('calls onPageChange with the adjacent page number', () => {
    const onPageChange = vi.fn();
    render(<EvidenceGrid clips={clips} page={2} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
  });

  it('logs no React key warning (stable _id keys)', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<EvidenceGrid clips={clips} page={1} onPageChange={noop} />);
    expect(error).not.toHaveBeenCalled();
  });

  it('uses no useEffect (pagination is derived during render)', () => {
    expect(source).not.toMatch(/useEffect/);
  });
});
