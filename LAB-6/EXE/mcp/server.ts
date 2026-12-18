import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

function logStderr(message: string): void {
  process.stderr.write(`[lab6-mcp] ${message}\n`);
}

function resolveWorkspacePath(rootDir: string, relativePath: string): { ok: true; fullPath: string } | { ok: false; reason: string } {
  const normalizedRoot = resolve(rootDir);
  const fullPath = resolve(normalizedRoot, relativePath);
  const rel = relative(normalizedRoot, fullPath);

  if (rel.startsWith('..') || rel.includes(':\\') || rel.startsWith('/')) {
    return { ok: false, reason: `Access denied: path "${relativePath}" resolves outside workspace.` };
  }

  if (!existsSync(fullPath)) {
    return { ok: false, reason: `File not found in workspace: "${relativePath}".` };
  }

  return { ok: true, fullPath };
}

export function createLab6McpServer(rootDir: string = process.cwd()): McpServer {
  const server = new McpServer(
    {
      name: 'lab6-social-evidence-devtools',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  server.registerTool(
    'inspect_component',
    {
      description:
        'Inspects a React/TypeScript source file in the Lab 6 workspace for React 19, WCAG, and legacy anti-pattern regressions.',
      inputSchema: z.object({
        relativePath: z.string().min(1).describe('Path relative to the LAB-6/EXE workspace root'),
      }),
      outputSchema: z.object({
        path: z.string(),
        lineCount: z.number().int().nonnegative(),
        hasDeprecatedPatterns: z.boolean(),
        findings: z.array(z.string()),
      }),
    },
    async ({ relativePath }) => {
      const target = resolveWorkspacePath(rootDir, relativePath);
      if (!target.ok) {
        logStderr(`inspect_component error: ${target.reason}`);
        return {
          isError: true,
          content: [{ type: 'text' as const, text: target.reason }],
        };
      }

      const source = readFileSync(target.fullPath, 'utf8');
      const lineCount = source.split(/\r?\n/).length;
      const findings: string[] = [];

      if (/ReactDOM\.render/.test(source)) {
        findings.push('Deprecated ReactDOM.render detected; use createRoot from react-dom/client.');
      }
      if (/<center\b/i.test(source)) {
        findings.push('Obsolete HTML4 <center> tag detected.');
      }
      if (/<div[^>]*post__option/.test(source)) {
        findings.push('Clickable <div className="post__option"> detected; replace with semantic <button>.');
      }
      if (/from ['"]form-data['"]/.test(source)) {
        findings.push('Node-only form-data import detected in browser code.');
      }
      if (/firebase\.auth\(/.test(source)) {
        findings.push('Legacy Firebase v8 namespace detected; use modular firebase/auth.');
      }

      const output = {
        path: relativePath,
        lineCount,
        hasDeprecatedPatterns: findings.length > 0,
        findings,
      };

      logStderr(`inspect_component scanned ${relativePath} (${findings.length} findings)`);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(output, null, 2) }],
        structuredContent: output,
      };
    },
  );

  server.registerTool(
    'audit_wcag_buttons',
    {
      description:
        'Audits interactive <button> elements in a TSX component for WCAG 2.2 AA attributes (type, aria-label, aria-pressed).',
      inputSchema: z.object({
        relativePath: z.string().min(1).describe('TSX file path relative to the workspace root'),
      }),
      outputSchema: z.object({
        path: z.string(),
        buttonCount: z.number().int().nonnegative(),
        missingTypeCount: z.number().int().nonnegative(),
        hasAriaAttributes: z.boolean(),
        passed: z.boolean(),
      }),
    },
    async ({ relativePath }) => {
      const target = resolveWorkspacePath(rootDir, relativePath);
      if (!target.ok) {
        logStderr(`audit_wcag_buttons error: ${target.reason}`);
        return {
          isError: true,
          content: [{ type: 'text' as const, text: target.reason }],
        };
      }

      const source = readFileSync(target.fullPath, 'utf8');
      const buttonTags = source.match(/<button\b[\s\S]*?>/g) ?? [];
      const missingTypeCount = buttonTags.filter((tag) => !/\btype=/.test(tag)).length;
      const hasAriaAttributes = /aria-(?:label|pressed|labelledby|describedby)=/.test(source);

      const output = {
        path: relativePath,
        buttonCount: buttonTags.length,
        missingTypeCount,
        hasAriaAttributes,
        passed: buttonTags.length > 0 && missingTypeCount === 0 && hasAriaAttributes,
      };

      logStderr(`audit_wcag_buttons scanned ${relativePath} (passed=${output.passed})`);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(output, null, 2) }],
        structuredContent: output,
      };
    },
  );

  return server;
}
