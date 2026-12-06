import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReelsFeed } from './ReelsFeed.jsx';

// Vitest turns imported CSS into an empty string, so read the stylesheet from disk.
const css = readFileSync(resolve(process.cwd(), 'src/styles/Reels.css'), 'utf8');

const reels = [
  { _id: 'reel-1', title: 'Himass handcam POV 01', videoUrl: 'https://example.com/1.mp4' },
  { _id: 'reel-2', title: 'TanVuu handcam POV 02', videoUrl: 'https://example.com/2.mp4' },
  { _id: 'reel-3', title: 'Himass handcam POV 03', videoUrl: 'https://example.com/3.mp4' },
];

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ReelsFeed', () => {
  it('renders one reel card per reel inside a labelled region', () => {
    render(<ReelsFeed reels={reels} />);
    expect(screen.getByRole('region', { name: 'Reels' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('logs no React key warning (stable _id keys)', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ReelsFeed reels={reels} />);
    expect(error).not.toHaveBeenCalled();
  });
});

describe('Reels.css contract (slide 24)', () => {
  it('uses a 100dvh scroll-snap container with native momentum', () => {
    expect(css).toMatch(/height:\s*100dvh/);
    expect(css).toMatch(/scroll-snap-type:\s*y mandatory/);
    expect(css).toMatch(/overflow-y:\s*scroll/);
  });

  it('keeps video from shifting layout with object-fit: cover', () => {
    expect(css).toMatch(/object-fit:\s*cover/);
  });

  it('has a GPU-accelerated marquee keyframe using translate3d', () => {
    expect(css).toMatch(/@keyframes marquee/);
    expect(css).toMatch(/translate3d/);
  });

  it('stops the marquee under prefers-reduced-motion', () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion:\s*reduce\)/);
  });
});
