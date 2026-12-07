import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import source from './ReelCard.jsx?raw';
import { ReelCard } from './ReelCard.jsx';

const reel = {
  _id: 'reel-1',
  title: 'Himass handcam POV 01',
  videoUrl: 'https://example.com/reel-1.mp4',
};

let observers = [];

class MockIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.observe = vi.fn();
    this.disconnect = vi.fn();
    observers.push(this);
  }
}

const setIntersecting = async (isIntersecting) => {
  await act(async () => {
    observers[0].callback([{ isIntersecting }]);
  });
};

let play;
let pause;

beforeEach(() => {
  observers = [];
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  play = vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  pause = vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ReelCard', () => {
  it('renders an article with the reel title and its video source', () => {
    const { container } = render(<ReelCard reel={reel} />);
    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: reel.title })).toBeInTheDocument();
    expect(container.querySelector('video')).toHaveAttribute('src', reel.videoUrl);
  });

  it('observes the card with a 0.75 threshold', () => {
    render(<ReelCard reel={reel} />);
    expect(observers).toHaveLength(1);
    expect(observers[0].options).toEqual({ threshold: 0.75 });
    expect(observers[0].observe).toHaveBeenCalledWith(screen.getByRole('article'));
  });

  it('plays the video when the card is at least 75% visible', async () => {
    render(<ReelCard reel={reel} />);
    await setIntersecting(true);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it('pauses the video when the card leaves the viewport', async () => {
    render(<ReelCard reel={reel} />);
    await setIntersecting(false);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(play).not.toHaveBeenCalled();
  });

  it('traps a blocked autoplay rejection and falls back to muted', async () => {
    play.mockRejectedValueOnce(new DOMException('blocked', 'NotAllowedError'));
    const { container } = render(<ReelCard reel={reel} />);
    const video = container.querySelector('video');
    expect(video.muted).toBe(false);
    await setIntersecting(true);
    expect(video.muted).toBe(true);
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = render(<ReelCard reel={reel} />);
    unmount();
    expect(observers[0].disconnect).toHaveBeenCalledTimes(1);
  });

  it('has a toggle button whose aria-pressed follows the video play state', () => {
    const { container } = render(<ReelCard reel={reel} />);
    const video = container.querySelector('video');
    const button = screen.getByRole('button', { name: 'Toggle reel playback' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.play(video);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    fireEvent.pause(video);
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('the toggle button pauses a playing video and plays a paused one', () => {
    const { container } = render(<ReelCard reel={reel} />);
    const video = container.querySelector('video');
    const button = screen.getByRole('button', { name: 'Toggle reel playback' });
    fireEvent.click(button);
    expect(play).toHaveBeenCalledTimes(1);
    fireEvent.play(video);
    fireEvent.click(button);
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it('uses no dead UI packages (react-ticker, MUI v4)', () => {
    expect(source).not.toMatch(/react-ticker/);
    expect(source).not.toMatch(/@material-ui/);
  });

  it('shows a lucide Play icon on the toggle, and a Pause icon while playing', () => {
    const { container } = render(<ReelCard reel={reel} />);
    const button = screen.getByRole('button', { name: 'Toggle reel playback' });
    expect(button.querySelector('svg.lucide-play')).not.toBeNull();
    fireEvent.play(container.querySelector('video'));
    expect(button.querySelector('svg.lucide-pause')).not.toBeNull();
    expect(button.querySelector('svg.lucide-play')).toBeNull();
  });

  it('shows a lucide chevron icon on the endorse button', () => {
    render(<ReelCard reel={reel} />);
    const button = screen.getByRole('button', { name: `Endorse ${reel.title}` });
    expect(button.querySelector('svg.lucide-chevron-up')).not.toBeNull();
  });

  it('keeps the icons decorative so the buttons keep their aria-label names', () => {
    render(<ReelCard reel={reel} />);
    const icons = screen.getAllByRole('button').flatMap((b) => [...b.querySelectorAll('svg')]);
    expect(icons.length).toBe(2);
    for (const icon of icons) expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('imports its icons from lucide-react and has no text glyph icons left', () => {
    expect(source).toMatch(/from 'lucide-react'/);
    expect(source).not.toMatch(/[▲▶❚]/);
  });
});
