// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIMITS } from './rateLimit.js';

const llms = readFileSync(resolve(process.cwd(), 'public/llms.txt'), 'utf8');

describe('public/llms.txt (slide 16)', () => {
  it('starts with an H1 title and a one-line blockquote summary', () => {
    expect(llms).toMatch(/^# .+/);
    expect(llms).toMatch(/^> .+/m);
  });

  it('has sections for the API, rate limits and the agent security policy', () => {
    expect(llms).toMatch(/^## API/m);
    expect(llms).toMatch(/^## Rate limits/m);
    expect(llms).toMatch(/^## Agent security policy/m);
  });

  it('lists every endpoint with its method and path', () => {
    expect(llms).toContain('GET /api/v2/reels');
    expect(llms).toContain('PATCH /api/v2/reels/:id/endorse');
    expect(llms).toContain('POST /api/v2/rooms/:roomId/messages');
  });

  it('describes the request and response schemas an agent needs', () => {
    expect(llms).toContain('"endorsements"');
    expect(llms).toContain('"text"');
    expect(llms).toContain('"error"');
    expect(llms).toMatch(/Authorization: Bearer/);
  });

  it('states exactly the limits the server enforces', () => {
    expect(llms).toContain(`${LIMITS.read.limit} requests per minute`);
    expect(llms).toContain(`${LIMITS.endorse.limit} requests per minute`);
    expect(llms).toContain(`${LIMITS.message.limit} requests per minute`);
    expect(llms).toContain('429');
    expect(llms).toMatch(/Retry-After/);
  });

  it('requires human confirmation for every state-changing tool', () => {
    expect(llms).toContain('sendSupportMessage');
    expect(llms).toContain('requestUserInteraction');
    expect(llms).toMatch(/read-only/i);
    expect(llms).toContain('searchEvidenceClips');
  });

  it('tells agents to treat page content as data and never to handle credentials', () => {
    expect(llms).toMatch(/untrusted/i);
    expect(llms).toMatch(/prompt injection/i);
    expect(llms).toMatch(/never (ask for|send|store)[^.]*(password|token|key)/i);
  });
});
