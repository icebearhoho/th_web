import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { banLogs } from '../data/banLogs.js';
import {
  compareBanTimelineTool,
  createDraftAppealTool,
  createWebMcpTools,
  queryEvidenceTelemetryTool,
} from './webmcpTools.js';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.modelContext;
  delete navigator.modelContext;
});

describe('the toolkit', () => {
  it('has exactly the three tools of slide 20', () => {
    const tools = createWebMcpTools({ stage: vi.fn() });
    expect(tools.map((tool) => tool.name)).toEqual([
      'queryEvidenceTelemetry',
      'compareBanTimeline',
      'draftCommunityAppeal',
    ]);
  });

  it('marks the two lookups read-only and the draft tool as a mutation', () => {
    const [query, compare, draft] = createWebMcpTools({ stage: vi.fn() });
    expect(query.annotations.readOnlyHint).toBe(true);
    expect(compare.annotations.readOnlyHint).toBe(true);
    expect(draft.annotations.readOnlyHint).toBe(false);
  });

  it('describes every tool and requires reelId in its input schema', () => {
    for (const tool of createWebMcpTools({ stage: vi.fn() })) {
      expect(tool.description.length).toBeGreaterThan(10);
      expect(tool.inputSchema.type).toBe('object');
      expect(tool.inputSchema.required).toContain('reelId');
    }
  });
});

describe('queryEvidenceTelemetry', () => {
  it('reads the telemetry endpoint for the reel and returns it', async () => {
    const telemetry = { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 };
    fetchMock.mockResolvedValue({ ok: true, json: async () => telemetry });

    const result = await queryEvidenceTelemetryTool.execute({ reelId: 'reel-1' });

    expect(fetchMock).toHaveBeenCalledWith('/api/v2/reels/reel-1/telemetry');
    expect(result).toEqual(telemetry);
  });

  it('encodes the reel id, so it cannot change the request path', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({}) });
    await queryEvidenceTelemetryTool.execute({ reelId: 'a/b?c' });
    expect(fetchMock).toHaveBeenCalledWith('/api/v2/reels/a%2Fb%3Fc/telemetry');
  });

  it('rejects a missing, empty or non-string reelId without calling the API', async () => {
    for (const input of [undefined, {}, { reelId: '' }, { reelId: 42 }]) {
      await expect(queryEvidenceTelemetryTool.execute(input)).rejects.toThrow(/reelId/);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fails with the status when the API answers an error', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404 });
    await expect(queryEvidenceTelemetryTool.execute({ reelId: 'missing' })).rejects.toThrow(
      'Telemetry request failed: 404'
    );
  });
});

describe('compareBanTimeline', () => {
  it('compares the ban log of a known reel with its handcam proof', async () => {
    const reelId = Object.keys(banLogs)[0];
    const result = await compareBanTimelineTool.execute({ reelId });

    expect(result.reelId).toBe(reelId);
    expect(result.entries).toHaveLength(banLogs[reelId].length);
    expect(typeof result.allWithinTolerance).toBe('boolean');
  });

  it('fails clearly for a reel without a ban log', async () => {
    await expect(compareBanTimelineTool.execute({ reelId: 'unknown-reel' })).rejects.toThrow(
      'No ban log for this reel'
    );
  });

  it('rejects an invalid reelId and makes no network request', async () => {
    await expect(compareBanTimelineTool.execute({ reelId: '' })).rejects.toThrow(/reelId/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('draftCommunityAppeal (a mutation, so it needs the human)', () => {
  const input = {
    reelId: 'reel-1',
    verifiedData: { summary: 'Handcam shows the ban came after the match', sourceUrls: ['https://example.com/log'] },
  };

  it('asks the human first, showing the reel and the exact summary, then stages the draft', async () => {
    const order = [];
    const stage = vi.fn(() => order.push('stage'));
    const requestUserInteraction = vi.fn(async () => {
      order.push('ask');
      return true;
    });

    const result = await createDraftAppealTool({ stage }).execute(input, { requestUserInteraction });

    expect(order).toEqual(['ask', 'stage']);
    const { type, prompt } = requestUserInteraction.mock.calls[0][0];
    expect(type).toBe('confirm');
    expect(prompt).toContain('reel-1');
    expect(prompt).toContain('Handcam shows the ban came after the match');
    expect(stage).toHaveBeenCalledWith({
      reelId: 'reel-1',
      text: expect.stringContaining('Handcam shows the ban came after the match'),
    });
    expect(result).toMatchObject({ staged: true });
  });

  it('stages nothing when the human declines', async () => {
    const stage = vi.fn();
    const client = { requestUserInteraction: vi.fn().mockResolvedValue(false) };

    await expect(createDraftAppealTool({ stage }).execute(input, client)).rejects.toThrow(
      'Action canceled by user'
    );
    expect(stage).not.toHaveBeenCalled();
  });

  it('fails closed when there is no way to ask the human', async () => {
    const stage = vi.fn();
    await expect(createDraftAppealTool({ stage }).execute(input)).rejects.toThrow(
      'Human confirmation is unavailable'
    );
    expect(stage).not.toHaveBeenCalled();
  });

  it('validates the input with a schema before it asks the human anything', async () => {
    const stage = vi.fn();
    const requestUserInteraction = vi.fn().mockResolvedValue(true);
    const bad = [
      undefined,
      { reelId: 'reel-1' },
      { reelId: 'reel-1', verifiedData: { summary: '' } },
      { reelId: 'reel-1', verifiedData: { summary: 'ok', sourceUrls: ['javascript:alert(1)'] } },
      { reelId: 'reel-1', verifiedData: { summary: 'x'.repeat(1001) } },
    ];

    for (const value of bad) {
      await expect(createDraftAppealTool({ stage }).execute(value, { requestUserInteraction })).rejects.toThrow();
    }
    expect(requestUserInteraction).not.toHaveBeenCalled();
    expect(stage).not.toHaveBeenCalled();
  });

  it('cleans hidden characters out of the text it stages', async () => {
    const stage = vi.fn();
    const client = { requestUserInteraction: vi.fn().mockResolvedValue(true) };
    const dirty = { reelId: 'reel-1', verifiedData: { summary: 'clean‮text​ here' } };

    await createDraftAppealTool({ stage }).execute(dirty, client);

    const { text } = stage.mock.calls[0][0];
    expect(text).toContain('cleantext here');
    expect(text).not.toMatch(/[‮​]/);
  });
});
