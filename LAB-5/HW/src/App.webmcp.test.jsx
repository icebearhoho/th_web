import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.jsx';
import { fetchReels } from './api/reels.js';

vi.mock('./api/reels.js', () => ({ fetchReels: vi.fn(), endorseReel: vi.fn() }));
vi.mock('./api/messages.js', () => ({ postMessageToApi: vi.fn() }));

class MockIntersectionObserver {
  constructor() {
    this.observe = vi.fn();
    this.disconnect = vi.fn();
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.modelContext;
});

describe('App: WebMCP chat tools', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    vi.mocked(fetchReels).mockResolvedValue([
      { _id: 'reel-1', title: 'Himass handcam POV 01', videoUrl: 'https://example.com/1.mp4', endorsements: 3 },
    ]);
  });

  it('exposes the three homework tools as soon as the app is mounted', async () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document, 'modelContext', { value: { registerTool }, configurable: true });

    render(<App />);
    await screen.findAllByRole('article');

    const names = registerTool.mock.calls.map(([tool]) => tool.name);
    expect(names).toEqual(
      expect.arrayContaining(['queryEvidenceTelemetry', 'compareBanTimeline', 'draftCommunityAppeal'])
    );
  });
});
