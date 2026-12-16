import { useWebMcpChatTools } from '../hooks/useWebMcpChatTools.js';

// Renders nothing; it exists so the tools register inside the provider.
export function WebMcpTools() {
  useWebMcpChatTools();
  return null;
}
