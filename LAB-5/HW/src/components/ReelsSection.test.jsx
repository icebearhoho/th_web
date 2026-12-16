import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchReels } from '../api/reels.js';
import { ReelsSection } from './ReelsSection.jsx';

vi.mock('../api/reels.js', () => ({ fetchReels: vi.fn(), endorseReel: vi.fn() }));

const reels = [
  { _id: 'reel-1', title: 'Himass handcam POV 01', videoUrl: 'https://example.com/1.mp4', endorsements: 3 },
  { _id: 'reel-2', title: 'TanVuu handcam POV 02', videoUrl: 'https://example.com/2.mp4', endorsements: 0 },
];

class MockIntersectionObserver {
  constructor() {
    this.observe = vi.fn();
    this.disconnect = vi.fn();
  }
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.mocked(fetchReels).mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ReelsSection', () => {
  it('shows a loading status while the request is pending', () => {
    vi.mocked(fetchReels).mockReturnValue(new Promise(() => {}));
    render(<ReelsSection />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading reels/i);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('renders one reel card per reel returned by the API', async () => {
    vi.mocked(fetchReels).mockResolvedValue(reels);
    render(<ReelsSection />);

    expect(await screen.findAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: reels[0].title })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: reels[1].title })).toBeInTheDocument();
    expect(screen.queryByText(/loading reels/i)).not.toBeInTheDocument();
  });

  it('passes the stored endorsement count down to each card', async () => {
    vi.mocked(fetchReels).mockResolvedValue(reels);
    render(<ReelsSection />);

    const button = await screen.findByRole('button', { name: `Endorse ${reels[0].title}` });
    expect(button).toHaveTextContent('3');
  });

  it('fetches once on mount and not again on re-render', async () => {
    vi.mocked(fetchReels).mockResolvedValue(reels);
    const { rerender } = render(<ReelsSection />);
    await screen.findAllByRole('article');
    rerender(<ReelsSection />);
    expect(fetchReels).toHaveBeenCalledTimes(1);
  });

  it('announces a load failure and shows no feed', async () => {
    vi.mocked(fetchReels).mockRejectedValue(new Error('500'));
    render(<ReelsSection />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load reels/i);
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('says so when the database holds no reels yet', async () => {
    vi.mocked(fetchReels).mockResolvedValue([]);
    render(<ReelsSection />);

    await waitFor(() => expect(screen.getByText(/no reels yet/i)).toBeInTheDocument());
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});
