import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.jsx';
import { fetchReels } from './api/reels.js';
import toggleSource from './components/ThemeToggle.jsx?raw';
import { clips } from './data/evidence.js';

vi.mock('./api/reels.js', () => ({ fetchReels: vi.fn(), endorseReel: vi.fn() }));
vi.mock('./api/messages.js', () => ({ postMessageToApi: vi.fn() }));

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
  vi.mocked(fetchReels).mockResolvedValue(reels);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.theme;
});

// The app opens on the Reels tab; wait for its fetch to settle before asserting.
const openApp = async () => {
  render(<App />);
  await screen.findAllByRole('article');
};

const openEvidenceTab = async () => {
  await openApp();
  fireEvent.click(screen.getByRole('tab', { name: 'Evidence' }));
};

describe('Dashboard shell', () => {
  it('renders the page heading and a main landmark', async () => {
    await openApp();
    expect(
      screen.getByRole('heading', { level: 1, name: /JusticeForHimassTanVuu/ })
    ).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('ThemeToggle reads only the dispatch context, never the state', () => {
    expect(toggleSource).toMatch(/useAppDispatch/);
    expect(toggleSource).not.toMatch(/useAppState/);
  });
});

describe('Tabs (activeTab in the provider state)', () => {
  it('offers Reels and Evidence tabs and opens on Reels', async () => {
    await openApp();
    expect(screen.getByRole('tab', { name: 'Reels' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Evidence' })).toHaveAttribute('aria-selected', 'false');
  });

  it('loads the reels from the API on the Reels tab', async () => {
    await openApp();
    expect(fetchReels).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: reels[0].title })).toBeInTheDocument();
  });

  it('switches to the evidence grid and hides the reels feed', async () => {
    await openEvidenceTab();
    expect(screen.getByRole('tab', { name: 'Evidence' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.queryByRole('region', { name: 'Reels' })).not.toBeInTheDocument();
  });

  it('keeps the evidence page when the user leaves the tab and comes back', async () => {
    await openEvidenceTab();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Reels' }));
    await screen.findAllByRole('article');
    fireEvent.click(screen.getByRole('tab', { name: 'Evidence' }));
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
  });
});

describe('Evidence tab', () => {
  it('shows the first page of evidence clips', async () => {
    await openEvidenceTab();
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByText(clips[0].title)).toBeInTheDocument();
    expect(screen.queryByText(clips[6].title)).not.toBeInTheDocument();
  });

  it('moves to the next page through the provider state', async () => {
    await openEvidenceTab();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText(clips[6].title)).toBeInTheDocument();
    expect(screen.queryByText(clips[0].title)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
  });
});

describe('WebMCP (slide 15)', () => {
  const install = (value) =>
    Object.defineProperty(document, 'modelContext', { value, configurable: true });

  afterEach(() => {
    delete document.modelContext;
  });

  it('exposes all five agent tools while the app is mounted and removes them on unmount', async () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { unmount } = render(<App />);
    await screen.findAllByRole('article');

    const names = registerTool.mock.calls.map(([tool]) => tool.name).sort();
    expect(names).toEqual([
      'compareBanTimeline',
      'draftCommunityAppeal',
      'queryEvidenceTelemetry',
      'searchEvidenceClips',
      'sendSupportMessage',
    ]);

    const signals = registerTool.mock.calls.map(([, options]) => options.signal);
    unmount();
    expect(signals.every((signal) => signal.aborted)).toBe(true);
  });
});

describe('Theme', () => {
  it('toggles the theme on the document element', async () => {
    await openApp();
    expect(document.documentElement.dataset.theme).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('keeps the current page when the theme changes', async () => {
    await openEvidenceTab();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Toggle theme' }));
    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of 3');
  });
});
