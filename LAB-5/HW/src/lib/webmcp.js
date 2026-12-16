// WebMCP compatibility layer. The API moved between Chrome releases, so every
// difference lives here and the hooks stay stable:
//   - Chrome 152+: document.modelContext (navigator.modelContext was removed)
//   - Chrome 148+: tools are unregistered by aborting the AbortSignal passed to
//     registerTool(); unregisterTool(name) only exists on older builds
export function getModelContext() {
  return document.modelContext ?? navigator.modelContext ?? null;
}

// Registers a tool and returns its cleanup function. A browser without WebMCP
// support gets a harmless no-op, so callers never need to feature-detect.
export function registerWebMcpTool(tool) {
  const modelContext = getModelContext();
  if (!modelContext) return () => {};

  const controller = new AbortController();
  try {
    // Current Chrome returns a Promise; a rejected registration is not fatal.
    Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(() => {});
  } catch {
    return () => {};
  }

  return () => {
    try {
      modelContext.unregisterTool?.(tool.name);
    } catch {
      // Already gone: nothing left to unregister.
    }
    controller.abort();
  };
}
