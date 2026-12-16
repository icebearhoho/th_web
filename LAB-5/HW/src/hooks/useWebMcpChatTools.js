import { useEffect } from 'react';
import { useAppDispatch } from '../context/AppContext.js';
import { registerWebMcpTool } from '../lib/webmcp.js';
import { createWebMcpTools } from '../mcp/webmcpTools.js';

// Registers the three evidence tools. The draft tool stages its text in app
// state, where the chat composer shows it for the human to edit and send.
export function useWebMcpChatTools() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const tools = createWebMcpTools({
      stage: (draft) => dispatch({ type: 'STAGE_APPEAL', payload: draft }),
    });
    const cleanups = tools.map(registerWebMcpTool);
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [dispatch]);
}
