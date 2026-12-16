// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const robots = readFileSync(resolve(process.cwd(), 'public/robots.txt'), 'utf8');

describe('public/robots.txt (slide 20)', () => {
  it('addresses every crawler', () => {
    expect(robots).toMatch(/^User-agent: \*$/m);
  });

  it('keeps crawlers out of the API but leaves the pages and llms.txt open', () => {
    expect(robots).toMatch(/^Disallow: \/api\/$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });

  it('points agents to llms.txt', () => {
    expect(robots).toContain('llms.txt');
  });
});
