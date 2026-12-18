import { GoogleGenAI } from '@google/genai';

export const QA_MCP_SERVERS = {
  playwright: {
    packageName: '@playwright/mcp',
    transport: 'stdio' as const,
    command: 'npx',
    args: ['-y', '@playwright/mcp'],
    primaryTool: 'browser_snapshot',
    purpose: 'Extracts structured accessibility trees for deterministic UI and WCAG verification.',
  },
  chromeDevTools: {
    packageName: 'chrome-devtools-mcp',
    transport: 'stdio' as const,
    command: 'npx',
    args: ['-y', 'chrome-devtools-mcp'],
    capabilities: ['lcp-inp-traces', 'network-waterfall-cors', 'console-errors'] as const,
    purpose: 'Captures LCP/INP performance traces, audits CORS/payload sizes, and monitors console errors.',
  },
  lab6Custom: {
    name: 'lab6-social-evidence-devtools',
    transport: 'streamable-http' as const,
    url: 'http://127.0.0.1:3333/mcp',
    tools: ['inspect_component', 'audit_wcag_buttons'] as const,
    purpose: 'Inspects React 19 / WCAG source compliance and feeds targeted repair patches.',
  },
} as const;

export interface GeminiQaClientConfig {
  client: GoogleGenAI;
  model: string;
  mcpServers: ReadonlyArray<{
    name: string;
    transport: 'streamable-http';
    url: string;
  }>;
}

export function createGeminiQaClientConfig(options: {
  apiKey?: string;
  model?: string;
  mcpUrl?: string;
} = {}): GeminiQaClientConfig {
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY ?? '';
  const client = new GoogleGenAI({ apiKey });

  return {
    client,
    model: options.model ?? 'gemini-2.5-flash',
    mcpServers: [
      {
        name: QA_MCP_SERVERS.lab6Custom.name,
        transport: 'streamable-http',
        url: options.mcpUrl ?? QA_MCP_SERVERS.lab6Custom.url,
      },
    ],
  };
}
