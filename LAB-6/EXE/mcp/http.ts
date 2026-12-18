import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createLab6McpServer } from './server.ts';

export const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
] as const;

export interface McpHttpServerOptions {
  rootDir?: string;
  allowedOrigins?: readonly string[];
}

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolveBody, rejectBody) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolveBody(Buffer.concat(chunks)));
    req.on('error', rejectBody);
  });
}

function toWebRequest(req: IncomingMessage, body: Buffer): Request {
  const host = req.headers.host ?? '127.0.0.1';
  const url = `http://${host}${req.url ?? '/mcp'}`;
  const headers = new Headers();

  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') {
      headers.set(key, value);
    } else if (Array.isArray(value)) {
      headers.set(key, value.join(', '));
    }
  }

  const method = req.method ?? 'GET';
  const hasBody = method !== 'GET' && method !== 'HEAD' && body.length > 0;
  return new Request(url, {
    method,
    headers,
    body: hasBody ? new Uint8Array(body) : undefined,
  });
}

export function createMcpHttpServer(options: McpHttpServerOptions = {}): {
  server: Server;
  close: () => Promise<void>;
} {
  const rootDir = options.rootDir ?? process.cwd();
  const allowedOrigins = new Set(options.allowedOrigins ?? DEFAULT_ALLOWED_ORIGINS);

  const handler = createMcpHandler(() => createLab6McpServer(rootDir), {
    responseMode: 'auto',
    onerror: (err) => {
      process.stderr.write(`[lab6-mcp-http] error: ${err.message}\n`);
    },
  });

  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    void (async () => {
      const origin = req.headers.origin;
      if (origin && !allowedOrigins.has(origin)) {
        res.statusCode = 403;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: `Forbidden: Origin "${origin}" is not allowed on local Streamable HTTP MCP endpoint.`,
          }),
        );
        return;
      }

      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      }

      const rawBody = await readBody(req);
      const webReq = toWebRequest(req, rawBody);
      const webRes = await handler.fetch(webReq);

      res.statusCode = webRes.status;
      webRes.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });

      const responseBytes = Buffer.from(await webRes.arrayBuffer());
      res.end(responseBytes);
    })().catch((err: unknown) => {
      process.stderr.write(
        `[lab6-mcp-http] unhandled: ${err instanceof Error ? err.message : String(err)}\n`,
      );
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
      }
      res.end(JSON.stringify({ error: 'Internal MCP HTTP transport error.' }));
    });
  });

  async function close(): Promise<void> {
    await handler.close();
    await new Promise<void>((res, rej) => {
      server.close((err) => (err ? rej(err) : res()));
    });
  }

  return { server, close };
}

const isDirectEntry =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectEntry) {
  const port = Number(process.env.MCP_HTTP_PORT) || 3333;
  const { server } = createMcpHttpServer();
  server.listen(port, '127.0.0.1', () => {
    process.stderr.write(
      `[lab6-mcp-http] Streamable HTTP MCP server listening strictly on http://127.0.0.1:${port}/mcp\n`,
    );
  });
}
