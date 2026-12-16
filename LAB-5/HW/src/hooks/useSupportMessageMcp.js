import { useEffect } from 'react';
import { registerWebMcpTool } from '../lib/webmcp.js';
import { supportMessageTool } from '../mcp/sendSupportMessage.js';

// Exposes the mutating sendSupportMessage tool. Registered once on mount and
// unregistered on unmount, so no ghost tool outlives the page.
export function useSupportMessageMcp() {
  useEffect(() => {
    return registerWebMcpTool(supportMessageTool);
  }, []);
}
