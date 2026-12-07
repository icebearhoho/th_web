import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clips } from '../data/evidence.js';
import source from './useEvidenceMcp.js?raw';
import { useEvidenceMcp } from './useEvidenceMcp.js';

const install = (value) =>
  Object.defineProperty(document, 'modelContext', { value, configurable: true });

const registeredTool = (registerTool) => registerTool.mock.calls[0][0];

afterEach(() => {
  delete document.modelContext;
  delete navigator.modelContext;
  vi.unstubAllGlobals();
});

describe('useEvidenceMcp (slide 15)', () => {
  it('does nothing when the browser has no WebMCP support', () => {
    expect(() => renderHook(() => useEvidenceMcp())).not.toThrow();
  });

  it('registers a single searchEvidenceClips tool', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    renderHook(() => useEvidenceMcp());

    expect(registerTool).toHaveBeenCalledTimes(1);
    expect(registeredTool(registerTool).name).toBe('searchEvidenceClips');
  });

  it('describes the tool and declares a string "player" input', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    renderHook(() => useEvidenceMcp());

    const tool = registeredTool(registerTool);
    expect(tool.description).toMatch(/player/i);
    expect(tool.inputSchema).toEqual({
      type: 'object',
      properties: { player: { type: 'string' } },
    });
  });

  it('marks the tool read-only', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    renderHook(() => useEvidenceMcp());

    expect(registeredTool(registerTool).annotations.readOnlyHint).toBe(true);
  });

  it('execute() returns the clips of the requested player, and never touches the network', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    renderHook(() => useEvidenceMcp());

    const { execute } = registeredTool(registerTool);
    const result = await execute({ player: 'Himass' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((clip) => clip.title.startsWith('Himass'))).toBe(true);
    expect(await execute({})).toEqual(clips);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('registers once, even across re-renders', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { rerender } = renderHook(() => useEvidenceMcp());
    rerender();
    rerender();

    expect(registerTool).toHaveBeenCalledTimes(1);
  });

  it('unregisters on unmount (AbortSignal on current Chrome)', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { unmount } = renderHook(() => useEvidenceMcp());
    const { signal } = registerTool.mock.calls[0][1];
    expect(signal.aborted).toBe(false);

    unmount();
    expect(signal.aborted).toBe(true);
  });

  it('calls unregisterTool("searchEvidenceClips") on unmount when the browser has it', () => {
    const unregisterTool = vi.fn();
    install({ registerTool: vi.fn(), unregisterTool });

    renderHook(() => useEvidenceMcp()).unmount();

    expect(unregisterTool).toHaveBeenCalledWith('searchEvidenceClips');
  });
});

describe('useEvidenceMcp source rules', () => {
  it('uses the slide-15 names and an empty dependency array', () => {
    expect(source).toMatch(/searchEvidenceClips/);
    expect(source).toMatch(/readOnlyHint:\s*true/);
    expect(source).toMatch(/\},\s*\[\]\s*\);/);
  });

  it('never calls the network, so a read-only tool cannot mutate anything', () => {
    expect(source).not.toMatch(/\bfetch\(/);
    expect(source).not.toMatch(/api\//);
  });
});
