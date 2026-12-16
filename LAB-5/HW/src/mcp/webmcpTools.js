import { z } from 'zod';
import { banLogs } from '../data/banLogs.js';
import { compareTimeline } from '../lib/banTimeline.js';
import { sanitizeText } from '../lib/sanitize.js';
import { askHuman } from './sendSupportMessage.js';

function checkReelId(input) {
  const reelId = input?.reelId;
  if (typeof reelId !== 'string' || !reelId.trim()) {
    throw new Error('reelId must be a non-empty string');
  }
  return reelId;
}

const reelIdSchema = { type: 'string', description: 'The id of the evidence reel' };

export const queryEvidenceTelemetryTool = {
  name: 'queryEvidenceTelemetry',
  description: 'Read the frame rate, vertical recoil and sync offset of one evidence reel.',
  inputSchema: { type: 'object', properties: { reelId: reelIdSchema }, required: ['reelId'] },
  annotations: { readOnlyHint: true },
  async execute(input) {
    const reelId = checkReelId(input);
    const response = await fetch(`/api/v2/reels/${encodeURIComponent(reelId)}/telemetry`);
    if (!response.ok) throw new Error(`Telemetry request failed: ${response.status}`);
    return response.json();
  },
};

export const compareBanTimelineTool = {
  name: 'compareBanTimeline',
  description: 'Compare the ban log of a reel with the handcam proof, in seconds.',
  inputSchema: { type: 'object', properties: { reelId: reelIdSchema }, required: ['reelId'] },
  annotations: { readOnlyHint: true },
  async execute(input) {
    const reelId = checkReelId(input);
    if (!Object.hasOwn(banLogs, reelId)) throw new Error('No ban log for this reel');
    return { reelId, ...compareTimeline(banLogs[reelId]) };
  },
};

const draftSchema = z.object({
  reelId: z.string().trim().min(1),
  verifiedData: z.object({
    summary: z.string().min(1).max(1000),
    sourceUrls: z
      .array(z.string().refine((url) => /^https?:\/\//i.test(url), 'must be an http(s) URL'))
      .max(5)
      .optional(),
  }),
});

// A mutation: validate, ask the human, then stage a draft they can still edit.
export function createDraftAppealTool({ stage }) {
  return {
    name: 'draftCommunityAppeal',
    description: 'Draft a community appeal from verified data. The user must confirm, then edit and send it.',
    inputSchema: {
      type: 'object',
      properties: {
        reelId: reelIdSchema,
        verifiedData: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            sourceUrls: { type: 'array', items: { type: 'string' } },
          },
          required: ['summary'],
        },
      },
      required: ['reelId', 'verifiedData'],
    },
    annotations: { readOnlyHint: false, consequentialHint: true },
    async execute(input, client) {
      const parsed = draftSchema.safeParse(input);
      if (!parsed.success) {
        throw new Error(`Invalid input: ${parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')}`);
      }
      const { reelId, verifiedData } = parsed.data;
      const summary = sanitizeText(verifiedData.summary);
      if (!summary) throw new Error('Invalid input: verifiedData.summary');
      const sources = (verifiedData.sourceUrls ?? []).map((url) => sanitizeText(url, 300));
      const text = sanitizeText(sources.length ? `${summary} Sources: ${sources.join(' ')}` : summary);

      const confirmed = await askHuman(`Stage this appeal draft for reel ${reelId}: "${text}"?`, client);
      if (!confirmed) throw new Error('Action canceled by user');

      stage({ reelId, text });
      return { staged: true, reelId };
    },
  };
}

export function createWebMcpTools({ stage }) {
  return [queryEvidenceTelemetryTool, compareBanTimelineTool, createDraftAppealTool({ stage })];
}
