// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { QA_MCP_SERVERS, createGeminiQaClientConfig } from './mcpConfig.ts';
import {
  DEFAULT_MAX_STEPS,
  ToolLoopAgent,
  createSelfHealingQaAgent,
  isStepCount,
  type AgentStepDecision,
} from './qaLoop.ts';

describe('Exercise 2.2 — ToolLoopAgent, Playwright MCP & Chrome DevTools MCP', () => {
  it('enforces mandatory stopWhen: isStepCount(20) loop containment against runaway planners', async () => {
    const readTool = vi.fn().mockResolvedValue({ ok: true });
    let calls = 0;

    const agent = new ToolLoopAgent({
      stopWhen: isStepCount(DEFAULT_MAX_STEPS),
      tools: { browser_snapshot: readTool },
      planNextStep: async (): Promise<AgentStepDecision> => {
        calls += 1;
        return { action: 'tool', toolName: 'browser_snapshot', args: { step: calls } };
      },
    });

    const result = await agent.run('Audit WCAG tree');
    expect(DEFAULT_MAX_STEPS).toBe(20);
    expect(result.stoppedByLimit).toBe(true);
    expect(result.stepsExecuted).toBe(20);
    expect(readTool).toHaveBeenCalledTimes(20);
  });

  it('fails closed on toolApproval: { applyPatch: "user-approval" } when denied or missing approval callback', async () => {
    const applyPatch = vi.fn().mockResolvedValue({ patched: true });

    // Case 1: no approval callback provided -> must fail closed, never call applyPatch
    const noCallbackAgent = new ToolLoopAgent({
      stopWhen: isStepCount(20),
      toolApproval: { applyPatch: 'user-approval' },
      tools: { applyPatch },
      planNextStep: async (history): Promise<AgentStepDecision> => {
        if (history.length === 0) {
          return {
            action: 'tool',
            toolName: 'applyPatch',
            args: { file: 'src/components/PostCard.tsx', diff: '+ aria-label="Like"' },
          };
        }
        return { action: 'finish', summary: 'Stopped after denial' };
      },
    });

    const deniedRes = await noCallbackAgent.run('Fix button a11y');
    expect(applyPatch).not.toHaveBeenCalled();
    expect(deniedRes.history[0]?.status).toBe('denied-by-human');

    // Case 2: explicit human approval returns true -> applyPatch executes once
    const approveSpy = vi.fn().mockResolvedValue(true);
    const approvedAgent = new ToolLoopAgent({
      stopWhen: isStepCount(20),
      toolApproval: { applyPatch: 'user-approval' },
      requestApproval: approveSpy,
      tools: { applyPatch },
      planNextStep: async (history): Promise<AgentStepDecision> => {
        if (history.length === 0) {
          return {
            action: 'tool',
            toolName: 'applyPatch',
            args: { file: 'src/components/PostCard.tsx', diff: '+ aria-label="Like"' },
          };
        }
        return { action: 'finish', summary: 'Patch applied after approval' };
      },
    });

    const okRes = await approvedAgent.run('Fix button a11y');
    expect(approveSpy).toHaveBeenCalledTimes(1);
    expect(applyPatch).toHaveBeenCalledTimes(1);
    expect(okRes.history[0]?.status).toBe('executed');
  });

  it('orchestrates autonomous self-healing: browser_snapshot -> devtools audit -> inspect_component -> human-gated applyPatch', async () => {
    const browserSnapshot = vi.fn().mockResolvedValue({
      role: 'main',
      violations: ['Button missing aria-label in PostCard.tsx'],
    });
    const devtoolsAudit = vi.fn().mockResolvedValue({
      lcpMs: 1120,
      inpMs: 42,
      consoleErrors: 0,
      corsIssues: [],
    });
    const inspectComponent = vi.fn().mockResolvedValue({
      path: 'src/components/PostCard.tsx',
      findings: ['Add aria-label to icon-only button'],
    });
    const applyPatch = vi.fn().mockResolvedValue({ written: true });
    const requestApproval = vi.fn().mockResolvedValue(true);

    const qaAgent = createSelfHealingQaAgent({
      browserSnapshot,
      devtoolsAudit,
      inspectComponent,
      applyPatch,
      requestApproval,
    });

    const report = await qaAgent.run('Verify #JusticeForHimassTanVuu feed UI & performance');

    expect(report.stoppedByLimit).toBe(false);
    expect(browserSnapshot).toHaveBeenCalledTimes(1);
    expect(devtoolsAudit).toHaveBeenCalledTimes(1);
    expect(inspectComponent).toHaveBeenCalledTimes(1);
    expect(requestApproval).toHaveBeenCalledTimes(1);
    expect(applyPatch).toHaveBeenCalledTimes(1);
    expect(report.summary).toMatch(/self-healing/i);
  });

  it('configures @playwright/mcp, chrome-devtools-mcp, local Streamable HTTP MCP and @google/genai SDK', () => {
    expect(QA_MCP_SERVERS.playwright.packageName).toBe('@playwright/mcp');
    expect(QA_MCP_SERVERS.playwright.primaryTool).toBe('browser_snapshot');
    expect(QA_MCP_SERVERS.chromeDevTools.packageName).toBe('chrome-devtools-mcp');
    expect(QA_MCP_SERVERS.lab6Custom.url).toBe('http://127.0.0.1:3333/mcp');

    const geminiConfig = createGeminiQaClientConfig({ apiKey: 'test-gemini-key' });
    expect(geminiConfig.model).toMatch(/gemini/i);
    expect(geminiConfig.mcpServers[0]?.url).toBe('http://127.0.0.1:3333/mcp');

    const configSrc = readFileSync(resolve(process.cwd(), 'agent/mcpConfig.ts'), 'utf8');
    expect(configSrc).toMatch(/from ['"]@google\/genai['"]/);
  });
});
