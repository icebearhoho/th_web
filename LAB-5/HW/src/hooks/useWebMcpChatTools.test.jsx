import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../context/AppProvider.jsx';
import { useAppState } from '../context/AppContext.js';
import { useWebMcpChatTools } from './useWebMcpChatTools.js';

const install = (value) =>
  Object.defineProperty(document, 'modelContext', { value, configurable: true });

afterEach(() => {
  delete document.modelContext;
});

const useBoth = () => {
  useWebMcpChatTools();
  return useAppState();
};

describe('useWebMcpChatTools', () => {
  it('does nothing when the browser has no WebMCP support', () => {
    expect(() => renderHook(() => useWebMcpChatTools(), { wrapper: AppProvider })).not.toThrow();
  });

  it('registers the three tools, once across re-renders', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { rerender } = renderHook(() => useWebMcpChatTools(), { wrapper: AppProvider });
    rerender();

    expect(registerTool.mock.calls.map(([tool]) => tool.name)).toEqual([
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ]);
  });

  it('unregisters every tool on unmount so no ghost tool is left behind', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { unmount } = renderHook(() => useWebMcpChatTools(), { wrapper: AppProvider });
    const signals = registerTool.mock.calls.map(([, options]) => options.signal);
    unmount();

    expect(signals).toHaveLength(3);
    expect(signals.every((signal) => signal.aborted)).toBe(true);
  });

  it('stages a confirmed draft into the app state, and nothing before that', async () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });
    const { result } = renderHook(useBoth, { wrapper: AppProvider });
    const draftTool = registerTool.mock.calls.map(([tool]) => tool).find((tool) => tool.name === 'draftCommunityAppeal');
    const input = { reelId: 'reel-1', verifiedData: { summary: 'Handcam shows the ban came late' } };

    expect(result.current.appealDraft).toBeNull();

    await act(async () => {
      await draftTool.execute(input, { requestUserInteraction: vi.fn().mockResolvedValue(false) }).catch(() => {});
    });
    expect(result.current.appealDraft).toBeNull();

    await act(async () => {
      await draftTool.execute(input, { requestUserInteraction: vi.fn().mockResolvedValue(true) });
    });
    expect(result.current.appealDraft).toEqual({
      reelId: 'reel-1',
      text: expect.stringContaining('Handcam shows the ban came late'),
    });
  });
});
