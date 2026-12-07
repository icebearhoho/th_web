import { useEffect } from 'react';
import { queryClips } from '../data/evidence.js';
import { registerWebMcpTool } from '../lib/webmcp.js';

// Exposes a read-only tool so a browser AI agent can inspect the clips.
// Registered once on mount and removed on unmount (empty dependency array).
export function useEvidenceMcp() {
  useEffect(() => {
    return registerWebMcpTool({
      name: 'searchEvidenceClips',
      description: 'Query FPS telemetry and handcam clips by player',
      inputSchema: {
        type: 'object',
        properties: { player: { type: 'string' } },
      },
      annotations: { readOnlyHint: true },
      execute: async ({ player } = {}) => queryClips(player),
    });
  }, []);
}
