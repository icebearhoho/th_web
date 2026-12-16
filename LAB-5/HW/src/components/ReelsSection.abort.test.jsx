import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fetchReels } from '../api/reels.js';
import { ReelsSection } from './ReelsSection.jsx';

vi.mock('../api/reels.js', () => ({ fetchReels: vi.fn(), endorseReel: vi.fn() }));

describe('ReelsSection cancels its request', () => {
  it('gives fetchReels an AbortSignal that is still open while mounted', () => {
    vi.mocked(fetchReels).mockReturnValue(new Promise(() => {}));
    render(<ReelsSection />);

    const signal = vi.mocked(fetchReels).mock.calls[0][0];
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal.aborted).toBe(false);
  });

  it('aborts the request when it unmounts', () => {
    vi.mocked(fetchReels).mockReturnValue(new Promise(() => {}));
    const { unmount } = render(<ReelsSection />);
    const signal = vi.mocked(fetchReels).mock.calls[0][0];

    unmount();

    expect(signal.aborted).toBe(true);
  });
});
