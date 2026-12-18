import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createLab6McpServer } from './server.ts';

// Stdio discipline: write diagnostics exclusively to stderr so stdout carries valid JSON-RPC only.
process.stderr.write('[lab6-mcp] Starting stdio MCP v2 server (2026-07-28 spec)...\n');

serveStdio(() => createLab6McpServer(process.cwd()), {
  onerror: (err) => {
    process.stderr.write(`[lab6-mcp] stdio error: ${err.message}\n`);
  },
});
