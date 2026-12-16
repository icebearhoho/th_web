import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import source from './useSupportMessageMcp.js?raw';
import { useSupportMessageMcp } from './useSupportMessageMcp.js';

vi.mock('../api/messages.js', () => ({ postMessageToApi: vi.fn() }));

const install = (value) =>
  Object.defineProperty(document, 'modelContext', { value, configurable: true });

afterEach(() => {
  delete document.modelContext;
});

describe('useSupportMessageMcp', () => {
  it('does nothing when the browser has no WebMCP support', () => {
    expect(() => renderHook(() => useSupportMessageMcp())).not.toThrow();
  });

  it('registers one mutating sendSupportMessage tool, once across re-renders', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { rerender } = renderHook(() => useSupportMessageMcp());
    rerender();

    expect(registerTool).toHaveBeenCalledTimes(1);
    const tool = registerTool.mock.calls[0][0];
    expect(tool.name).toBe('sendSupportMessage');
    expect(tool.annotations.readOnlyHint).toBe(false);
  });

  it('unregisters the tool on unmount so no ghost tool is left behind', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install({ registerTool });

    const { unmount } = renderHook(() => useSupportMessageMcp());
    const { signal } = registerTool.mock.calls[0][1];
    unmount();

    expect(signal.aborted).toBe(true);
  });

  it('uses an empty dependency array', () => {
    expect(source).toMatch(/\},\s*\[\]\s*\);/);
  });
});
