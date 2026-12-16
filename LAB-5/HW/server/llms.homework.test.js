// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIMITS } from './rateLimit.js';

const llms = readFileSync(resolve(process.cwd(), 'public/llms.txt'), 'utf8');

describe('public/llms.txt (homework 2)', () => {
  it('documents the two new endpoints', () => {
    expect(llms).toContain('GET /api/v2/reels/:id/telemetry');
    expect(llms).toContain('POST /api/v2/reels/:id/signatures');
  });

  it('explains the telemetry fields and the one-signature-per-person rule (409)', () => {
    expect(llms).toContain('"fps"');
    expect(llms).toContain('"verticalRecoilDeg"');
    expect(llms).toContain('"syncOffsetMs"');
    expect(llms).toContain('409');
    expect(llms).toContain('Already signed');
  });

  it('lists the three WebMCP tools and which one needs the human', () => {
    expect(llms).toContain('queryEvidenceTelemetry');
    expect(llms).toContain('compareBanTimeline');
    expect(llms).toContain('draftCommunityAppeal');
    expect(llms).toMatch(/draftCommunityAppeal[^\n]*requestUserInteraction/);
  });

  it('keeps the read limit at 100 requests per minute, as in the slide', () => {
    expect(LIMITS.read.limit).toBe(100);
    expect(llms).toMatch(/GET \/api\/v2\/reels: 100 requests per minute/);
    expect(llms).toMatch(/telemetry[^\n]*100 requests per minute/);
  });

  it('warns about instructions hidden in invisible text or in tool results', () => {
    expect(llms).toMatch(/hidden|invisible/i);
    expect(llms).toMatch(/verified data/i);
  });
});
