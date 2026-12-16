import { afterEach, describe, expect, it, vi } from 'vitest';
import { getModelContext, registerWebMcpTool } from './webmcp.js';

const tool = { name: 'demoTool', description: 'Demo', execute: async () => 'ok' };

const install = (target, value) =>
  Object.defineProperty(target, 'modelContext', { value, configurable: true });

afterEach(() => {
  delete document.modelContext;
  delete navigator.modelContext;
});

describe('getModelContext', () => {
  it('returns null when the browser has no WebMCP support', () => {
    expect(getModelContext()).toBeNull();
  });

  it('uses navigator.modelContext on older Chrome', () => {
    const legacy = { registerTool: vi.fn() };
    install(navigator, legacy);
    expect(getModelContext()).toBe(legacy);
  });

  it('prefers document.modelContext over navigator.modelContext (Chrome 152+)', () => {
    const current = { registerTool: vi.fn() };
    install(navigator, { registerTool: vi.fn() });
    install(document, current);
    expect(getModelContext()).toBe(current);
  });
});

describe('registerWebMcpTool', () => {
  it('does nothing, and does not throw, when WebMCP is unsupported', () => {
    const cleanup = registerWebMcpTool(tool);
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });

  it('registers the tool with an AbortSignal and aborts it on cleanup (current Chrome)', () => {
    const registerTool = vi.fn().mockResolvedValue(undefined);
    install(document, { registerTool });

    const cleanup = registerWebMcpTool(tool);

    expect(registerTool).toHaveBeenCalledTimes(1);
    const [registered, options] = registerTool.mock.calls[0];
    expect(registered).toBe(tool);
    expect(options.signal.aborted).toBe(false);

    cleanup();
    expect(options.signal.aborted).toBe(true);
  });

  it('also calls unregisterTool(name) when the browser still has it (older Chrome)', () => {
    const unregisterTool = vi.fn();
    install(navigator, { registerTool: vi.fn(), unregisterTool });

    registerWebMcpTool(tool)();

    expect(unregisterTool).toHaveBeenCalledWith('demoTool');
  });

  it('ignores a rejected registration instead of raising an unhandled rejection', async () => {
    install(document, { registerTool: vi.fn().mockRejectedValue(new Error('duplicate')) });
    expect(() => registerWebMcpTool(tool)).not.toThrow();
    await Promise.resolve();
  });

  it('survives registerTool throwing synchronously and returns a harmless cleanup', () => {
    install(document, {
      registerTool: vi.fn(() => {
        throw new Error('InvalidStateError');
      }),
    });
    const cleanup = registerWebMcpTool(tool);
    expect(() => cleanup()).not.toThrow();
  });
});
