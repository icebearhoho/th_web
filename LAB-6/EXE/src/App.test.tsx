import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

vi.mock('./hooks/useAuthUser', () => ({
  useAuthUser: () => ({ user: null, loading: false }),
}));

vi.mock('./hooks/usePusherDelta', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./hooks/usePusherDelta')>();
  return {
    ...actual,
    usePusherDelta: vi.fn(),
  };
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App (#JusticeForHimassTanVuu Social Evidence Feed Shell — Sprint 1, S1.2)', () => {
  it('renders StoriesStrip, EvidenceUploadForm and PostStream with zero console warnings', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(<App />);

    expect(screen.getByRole('region', { name: /player incident stories/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /submit community evidence/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /evidence dossier stream/i })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);

    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('opens an incident story log on click and prepends a newly submitted evidence dossier to PostStream', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Offline dev preview — no backend attached')),
    );

    render(<App />);

    // Select a player incident story log
    const storyBtn = screen.getByRole('button', { name: /himass.*240fps handcam/i });
    await user.click(storyBtn);
    expect(storyBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText(/selected incident log detail/i)).toBeInTheDocument();

    // Submit a new community evidence dossier via native form submit
    await user.type(
      screen.getByLabelText(/evidence dossier summary/i),
      'Verified LAN audio sync confirms clean team callout before smoke shot.',
    );
    await user.click(screen.getByRole('button', { name: /publish evidence/i }));

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(4);
    });

    const articles = screen.getAllByRole('article');
    expect(articles[0]).toHaveTextContent(
      /Verified LAN audio sync confirms clean team callout before smoke shot\./i,
    );
  });
});
