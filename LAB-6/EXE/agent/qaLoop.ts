export const DEFAULT_MAX_STEPS = 20;

export type ToolApprovalPolicy = 'auto' | 'user-approval';

export type StopPredicate = (context: { stepCount: number }) => boolean;

export function isStepCount(maxSteps: number): StopPredicate {
  if (!Number.isInteger(maxSteps) || maxSteps <= 0) {
    throw new Error('maxSteps must be a positive integer.');
  }
  return ({ stepCount }) => stepCount >= maxSteps;
}

export type ToolHandler = (args: Record<string, unknown>) => Promise<unknown>;

export interface ApprovalRequest {
  toolName: string;
  args: Record<string, unknown>;
}

export interface AgentHistoryEntry {
  step: number;
  toolName: string;
  args: Record<string, unknown>;
  status: 'executed' | 'denied-by-human' | 'error';
  result?: unknown;
  error?: string;
}

export type AgentStepDecision =
  | { action: 'tool'; toolName: string; args: Record<string, unknown> }
  | { action: 'finish'; summary: string };

export interface ToolLoopAgentOptions {
  stopWhen: StopPredicate;
  tools: Record<string, ToolHandler>;
  toolApproval?: Record<string, ToolApprovalPolicy>;
  requestApproval?: (req: ApprovalRequest) => Promise<boolean>;
  planNextStep: (
    history: readonly AgentHistoryEntry[],
    goal: string,
  ) => Promise<AgentStepDecision>;
}

export interface AgentRunResult {
  summary: string;
  stepsExecuted: number;
  stoppedByLimit: boolean;
  history: AgentHistoryEntry[];
}

// Bounded autonomous QA loop with mandatory stopWhen containment and fail-closed human approval.
export class ToolLoopAgent {
  private readonly stopWhen: StopPredicate;
  private readonly tools: Record<string, ToolHandler>;
  private readonly toolApproval: Record<string, ToolApprovalPolicy>;
  private readonly requestApproval?: (req: ApprovalRequest) => Promise<boolean>;
  private readonly planNextStep: ToolLoopAgentOptions['planNextStep'];

  constructor(options: ToolLoopAgentOptions) {
    this.stopWhen = options.stopWhen;
    this.tools = options.tools;
    this.toolApproval = options.toolApproval ?? {};
    this.requestApproval = options.requestApproval;
    this.planNextStep = options.planNextStep;
  }

  async run(goal: string): Promise<AgentRunResult> {
    const history: AgentHistoryEntry[] = [];
    let stepsExecuted = 0;

    while (!this.stopWhen({ stepCount: stepsExecuted })) {
      const decision = await this.planNextStep(history, goal);
      if (decision.action === 'finish') {
        return {
          summary: decision.summary,
          stepsExecuted,
          stoppedByLimit: false,
          history,
        };
      }

      stepsExecuted += 1;
      const { toolName, args } = decision;
      const handler = this.tools[toolName];
      if (!handler) {
        history.push({
          step: stepsExecuted,
          toolName,
          args,
          status: 'error',
          error: `Unknown tool: ${toolName}`,
        });
        continue;
      }

      const policy = this.toolApproval[toolName] ?? 'auto';
      if (policy === 'user-approval') {
        // Fail-closed: if no human approval channel is wired or user declines, block mutation.
        const approved = this.requestApproval
          ? await this.requestApproval({ toolName, args })
          : false;
        if (!approved) {
          history.push({
            step: stepsExecuted,
            toolName,
            args,
            status: 'denied-by-human',
          });
          continue;
        }
      }

      try {
        const result = await handler(args);
        history.push({
          step: stepsExecuted,
          toolName,
          args,
          status: 'executed',
          result,
        });
      } catch (err: unknown) {
        history.push({
          step: stepsExecuted,
          toolName,
          args,
          status: 'error',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      summary: `Loop halted by stopWhen containment boundary after ${stepsExecuted} steps.`,
      stepsExecuted,
      stoppedByLimit: true,
      history,
    };
  }
}

export interface SelfHealingQaTools {
  browserSnapshot: ToolHandler;
  devtoolsAudit: ToolHandler;
  inspectComponent: ToolHandler;
  applyPatch: ToolHandler;
  requestApproval?: (req: ApprovalRequest) => Promise<boolean>;
}

export function createSelfHealingQaAgent(tools: SelfHealingQaTools): ToolLoopAgent {
  return new ToolLoopAgent({
    stopWhen: isStepCount(DEFAULT_MAX_STEPS),
    toolApproval: {
      applyPatch: 'user-approval',
    },
    requestApproval: tools.requestApproval,
    tools: {
      browser_snapshot: tools.browserSnapshot,
      devtools_audit: tools.devtoolsAudit,
      inspect_component: tools.inspectComponent,
      applyPatch: tools.applyPatch,
    },
    planNextStep: async (history): Promise<AgentStepDecision> => {
      if (history.length === 0) {
        return {
          action: 'tool',
          toolName: 'browser_snapshot',
          args: { url: 'http://localhost:5173' },
        };
      }
      if (history.length === 1) {
        return {
          action: 'tool',
          toolName: 'devtools_audit',
          args: { metrics: ['LCP', 'INP', 'CORS', 'console'] },
        };
      }
      if (history.length === 2) {
        return {
          action: 'tool',
          toolName: 'inspect_component',
          args: { relativePath: 'src/components/PostCard.tsx' },
        };
      }
      if (history.length === 3) {
        return {
          action: 'tool',
          toolName: 'applyPatch',
          args: {
            relativePath: 'src/components/PostCard.tsx',
            patch: 'Ensure interactive action buttons carry dynamic aria-label and aria-pressed',
          },
        };
      }
      return {
        action: 'finish',
        summary: 'Self-healing QA audit completed with bounded loop and human-gated patch review.',
      };
    },
  });
}
