// @vitest-environment node
import { readFileSync } from 'node:fs';
import { type AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CLIENT_CAPABILITIES_META_KEY,
  CLIENT_INFO_META_KEY,
  PROTOCOL_VERSION_META_KEY,
} from '@modelcontextprotocol/server';
import { createMcpHttpServer } from './http.ts';

const MODERN_META = {
  [PROTOCOL_VERSION_META_KEY]: '2026-07-28',
  [CLIENT_INFO_META_KEY]: { name: 'lab6-test-client', version: '1.0.0' },
  [CLIENT_CAPABILITIES_META_KEY]: {},
};

let activeCleanup: (() => Promise<void>) | null = null;

afterEach(async () => {
  if (activeCleanup) {
    await activeCleanup();
    activeCleanup = null;
  }
});

async function startMcpHttp(allowedOrigins?: string[]) {
  const { server, close } = createMcpHttpServer({
    rootDir: process.cwd(),
    allowedOrigins,
  });

  await new Promise<void>((res) => server.listen(0, '127.0.0.1', () => res()));
  const addr = server.address() as AddressInfo;
  activeCleanup = close;
  return {
    address: addr.address,
    url: `http://127.0.0.1:${addr.port}/mcp`,
  };
}

describe('Exercise 2.1 — Custom MCP Server (v2 SDK, stdio & Streamable HTTP)', () => {
  it('binds strictly to 127.0.0.1 and rejects mismatched Origin headers with HTTP 403', async () => {
    const { address, url } = await startMcpHttp(['http://localhost:5173']);

    expect(address).toBe('127.0.0.1');

    const badOriginRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Origin: 'https://evil-site.example',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list',
        params: { _meta: MODERN_META },
      }),
    });

    expect(badOriginRes.status).toBe(403);
  });

  it('lists registered tools via Streamable HTTP and inspects a valid React component', async () => {
    const { url } = await startMcpHttp(['http://localhost:5173']);

    const listRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Origin: 'http://localhost:5173',
        'MCP-Protocol-Version': '2026-07-28',
        'Mcp-Method': 'tools/list',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list',
        params: { _meta: MODERN_META },
      }),
    });

    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as {
      result?: { tools?: Array<{ name: string }> };
    };
    const toolNames = (listBody.result?.tools ?? []).map((t) => t.name);
    expect(toolNames).toContain('inspect_component');
    expect(toolNames).toContain('audit_wcag_buttons');

    const callRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Origin: 'http://localhost:5173',
        'MCP-Protocol-Version': '2026-07-28',
        'Mcp-Method': 'tools/call',
        'Mcp-Name': 'inspect_component',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          _meta: MODERN_META,
          name: 'inspect_component',
          arguments: { relativePath: 'src/components/PostCard.tsx' },
        },
      }),
    });

    expect(callRes.status).toBe(200);
    const callBody = (await callRes.json()) as {
      result?: {
        isError?: boolean;
        structuredContent?: { hasDeprecatedPatterns: boolean; lineCount: number };
      };
    };
    expect(callBody.result?.isError).not.toBe(true);
    expect(callBody.result?.structuredContent?.hasDeprecatedPatterns).toBe(false);
    expect(callBody.result?.structuredContent?.lineCount).toBeGreaterThan(10);
  });

  it('returns an MCP Error Frame { isError: true, content: [{ type: "text", text }] } on missing file or path traversal', async () => {
    const { url } = await startMcpHttp(['http://localhost:5173']);

    const missingRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Origin: 'http://localhost:5173',
        'MCP-Protocol-Version': '2026-07-28',
        'Mcp-Method': 'tools/call',
        'Mcp-Name': 'inspect_component',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          _meta: MODERN_META,
          name: 'inspect_component',
          arguments: { relativePath: 'src/components/NonExistent.tsx' },
        },
      }),
    });

    expect(missingRes.status).toBe(200);
    const missingBody = (await missingRes.json()) as {
      result?: { isError?: boolean; content?: Array<{ type: string; text: string }> };
    };
    expect(missingBody.result?.isError).toBe(true);
    expect(missingBody.result?.content?.[0]?.type).toBe('text');
    expect(missingBody.result?.content?.[0]?.text).toMatch(/not found/i);

    const traversalRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        Origin: 'http://localhost:5173',
        'MCP-Protocol-Version': '2026-07-28',
        'Mcp-Method': 'tools/call',
        'Mcp-Name': 'inspect_component',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: {
          _meta: MODERN_META,
          name: 'inspect_component',
          arguments: { relativePath: '../../package.json' },
        },
      }),
    });

    expect(traversalRes.status).toBe(200);
    const traversalBody = (await traversalRes.json()) as {
      result?: { isError?: boolean; content?: Array<{ type: string; text: string }> };
    };
    expect(traversalBody.result?.isError).toBe(true);
    expect(traversalBody.result?.content?.[0]?.text).toMatch(/outside workspace/i);
  });

  it('source rules: uses @modelcontextprotocol/server + zod/v4, registerTool(), zero legacy v1 SDK, and zero console.log to stdout', () => {
    const serverSrc = readFileSync(resolve(process.cwd(), 'mcp/server.ts'), 'utf8');
    const stdioSrc = readFileSync(resolve(process.cwd(), 'mcp/stdio.ts'), 'utf8');
    const httpSrc = readFileSync(resolve(process.cwd(), 'mcp/http.ts'), 'utf8');

    expect(serverSrc).toMatch(/@modelcontextprotocol\/server/);
    expect(serverSrc).toMatch(/from ['"]zod\/v4['"]/);
    expect(serverSrc).toMatch(/\.registerTool\(/);
    expect(serverSrc).not.toMatch(/@modelcontextprotocol\/sdk/);

    // Strict stdio discipline: zero console.log (stdout) across MCP modules.
    expect(serverSrc).not.toMatch(/console\.log\(/);
    expect(stdioSrc).not.toMatch(/console\.log\(/);
    expect(httpSrc).not.toMatch(/console\.log\(/);
    expect(httpSrc).toMatch(/127\.0\.0\.1/);
  });
});
