import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { endorseReel } from '../api/reels.js';
import { ReelCard } from './ReelCard.jsx';

vi.mock('../api/reels.js', () => ({ endorseReel: vi.fn() }));

const reel = {
  _id: 'reel-1',
  title: 'Himass handcam POV 01',
  videoUrl: 'https://example.com/reel-1.mp4',
  endorsements: 5,
};

let observers = [];

class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
    this.observe = vi.fn();
    this.disconnect = vi.fn();
    observers.push(this);
  }
}

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const endorseButton = () => screen.getByRole('button', { name: /endorse/i });

beforeEach(() => {
  observers = [];
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
  vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.mocked(endorseReel).mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ReelCard endorsement wiring', () => {
  it('shows the endorsement count it was given', () => {
    render(<ReelCard reel={reel} />);
    expect(endorseButton()).toHaveTextContent('5');
  });

  it('falls back to 0 when the reel has no endorsements field', () => {
    render(<ReelCard reel={{ ...reel, endorsements: undefined }} />);
    expect(endorseButton()).toHaveTextContent('0');
  });

  it('has an accessible name that includes the reel title', () => {
    render(<ReelCard reel={reel} />);
    expect(endorseButton()).toHaveAccessibleName(/Himass handcam POV 01/);
  });

  it('calls endorseReel with the reel id and shows the count the server returned', async () => {
    vi.mocked(endorseReel).mockResolvedValue({ _id: 'reel-1', endorsements: 6 });
    render(<ReelCard reel={reel} />);

    fireEvent.click(endorseButton());

    expect(endorseReel).toHaveBeenCalledWith('reel-1');
    await waitFor(() => expect(endorseButton()).toHaveTextContent('6'));
  });

  it('trusts the server count, not a local +1 (another viewer may have endorsed too)', async () => {
    vi.mocked(endorseReel).mockResolvedValue({ _id: 'reel-1', endorsements: 42 });
    render(<ReelCard reel={reel} />);

    fireEvent.click(endorseButton());

    await waitFor(() => expect(endorseButton()).toHaveTextContent('42'));
  });

  it('keeps the button enabled while a request is pending so simultaneous clicks all reach the server', async () => {
    const first = deferred();
    const second = deferred();
    vi.mocked(endorseReel)
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    render(<ReelCard reel={reel} />);

    fireEvent.click(endorseButton());
    expect(endorseButton()).toBeEnabled();
    fireEvent.click(endorseButton());

    expect(endorseReel).toHaveBeenCalledTimes(2);

    await act(async () => {
      first.resolve({ _id: 'reel-1', endorsements: 6 });
      second.resolve({ _id: 'reel-1', endorsements: 7 });
    });
    await waitFor(() => expect(endorseButton()).toHaveTextContent('7'));
  });

  it('never lets a late, lower response roll the count back', async () => {
    const first = deferred();
    const second = deferred();
    vi.mocked(endorseReel)
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    render(<ReelCard reel={reel} />);

    fireEvent.click(endorseButton());
    fireEvent.click(endorseButton());

    await act(async () => {
      second.resolve({ _id: 'reel-1', endorsements: 7 });
    });
    await act(async () => {
      first.resolve({ _id: 'reel-1', endorsements: 6 });
    });

    expect(endorseButton()).toHaveTextContent('7');
  });

  it('keeps the old count and announces the failure when the request is rejected', async () => {
    vi.mocked(endorseReel).mockRejectedValue(new Error('500'));
    render(<ReelCard reel={reel} />);

    fireEvent.click(endorseButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not endorse/i);
    expect(endorseButton()).toHaveTextContent('5');
  });

  it('clears the failure message after a later click succeeds', async () => {
    vi.mocked(endorseReel)
      .mockRejectedValueOnce(new Error('500'))
      .mockResolvedValueOnce({ _id: 'reel-1', endorsements: 6 });
    render(<ReelCard reel={reel} />);

    fireEvent.click(endorseButton());
    await screen.findByRole('alert');
    fireEvent.click(endorseButton());

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(endorseButton()).toHaveTextContent('6');
  });
});
