import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postMessageToApi } from '../api/messages.js';
import source from './sendSupportMessage.js?raw';
import { sendSupportMessage, supportMessageTool } from './sendSupportMessage.js';

vi.mock('../api/messages.js', () => ({ postMessageToApi: vi.fn() }));

const params = { roomId: 'community-appeal-hub', message: 'Handcam footage verified' };

const install = (target, value) =>
  Object.defineProperty(target, 'modelContext', { value, configurable: true });

beforeEach(() => {
  vi.mocked(postMessageToApi).mockReset();
  vi.mocked(postMessageToApi).mockResolvedValue({ _id: 'm1' });
});

afterEach(() => {
  delete document.modelContext;
  delete navigator.modelContext;
});

describe('sendSupportMessage consent gate (slide 16)', () => {
  it('asks the human first, with a prompt that shows the room and the exact message', async () => {
    const requestUserInteraction = vi.fn().mockResolvedValue(true);

    await sendSupportMessage(params, { requestUserInteraction });

    expect(requestUserInteraction).toHaveBeenCalledWith({
      type: 'confirm',
      prompt: 'Post public appeal to room community-appeal-hub: "Handcam footage verified"?',
    });
  });

  it('sends nothing until the human has answered', async () => {
    let answer;
    const requestUserInteraction = vi.fn(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        })
    );

    const pending = sendSupportMessage(params, { requestUserInteraction });
    await Promise.resolve();
    expect(postMessageToApi).not.toHaveBeenCalled();

    answer(true);
    await pending;
    expect(postMessageToApi).toHaveBeenCalledTimes(1);
  });

  it('posts through the API after approval and returns the stored message', async () => {
    const requestUserInteraction = vi.fn().mockResolvedValue(true);

    await expect(sendSupportMessage(params, { requestUserInteraction })).resolves.toEqual({
      _id: 'm1',
    });
    expect(postMessageToApi).toHaveBeenCalledWith('community-appeal-hub', 'Handcam footage verified');
    expect(requestUserInteraction.mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(postMessageToApi).mock.invocationCallOrder[0]
    );
  });

  it('throws "Action canceled by user" and sends nothing when the human declines', async () => {
    const requestUserInteraction = vi.fn().mockResolvedValue(false);

    await expect(sendSupportMessage(params, { requestUserInteraction })).rejects.toThrow(
      'Action canceled by user'
    );
    expect(postMessageToApi).not.toHaveBeenCalled();
  });

  it('sends nothing when the confirmation itself fails or is dismissed', async () => {
    const requestUserInteraction = vi.fn().mockRejectedValue(new Error('dismissed'));

    await expect(sendSupportMessage(params, { requestUserInteraction })).rejects.toThrow();
    expect(postMessageToApi).not.toHaveBeenCalled();
  });

  it('fails closed when the browser offers no way to ask the human', async () => {
    await expect(sendSupportMessage(params, undefined)).rejects.toThrow(/confirmation/i);
    expect(postMessageToApi).not.toHaveBeenCalled();
  });

  it('uses modelContext.requestUserInteraction when the agent client has none', async () => {
    const requestUserInteraction = vi.fn().mockResolvedValue(true);
    install(document, { requestUserInteraction });

    await sendSupportMessage(params, {});

    expect(requestUserInteraction).toHaveBeenCalledTimes(1);
    expect(postMessageToApi).toHaveBeenCalledTimes(1);
  });

  it('prefers the agent client over modelContext', async () => {
    const fromClient = vi.fn().mockResolvedValue(true);
    const fromContext = vi.fn().mockResolvedValue(true);
    install(document, { requestUserInteraction: fromContext });

    await sendSupportMessage(params, { requestUserInteraction: fromClient });

    expect(fromClient).toHaveBeenCalledTimes(1);
    expect(fromContext).not.toHaveBeenCalled();
  });
});

describe('sendSupportMessage input checks', () => {
  const approve = () => ({ requestUserInteraction: vi.fn().mockResolvedValue(true) });

  it.each([
    ['no params', undefined],
    ['missing roomId', { message: 'hi' }],
    ['missing message', { roomId: 'lobby' }],
    ['blank message', { roomId: 'lobby', message: '   ' }],
    ['non-string message', { roomId: 'lobby', message: { evil: true } }],
    ['over-long message', { roomId: 'lobby', message: 'x'.repeat(1001) }],
  ])('rejects %s before asking the human or touching the network', async (_label, input) => {
    const client = approve();

    await expect(sendSupportMessage(input, client)).rejects.toThrow();
    expect(client.requestUserInteraction).not.toHaveBeenCalled();
    expect(postMessageToApi).not.toHaveBeenCalled();
  });
});

describe('supportMessageTool definition', () => {
  it('is named sendSupportMessage and requires roomId and message', () => {
    expect(supportMessageTool.name).toBe('sendSupportMessage');
    expect(supportMessageTool.description).toMatch(/message/i);
    expect(supportMessageTool.inputSchema.required).toEqual(['roomId', 'message']);
    expect(supportMessageTool.inputSchema.properties.roomId.type).toBe('string');
    expect(supportMessageTool.inputSchema.properties.message.type).toBe('string');
  });

  it('is declared as mutating: not read-only, and consequential', () => {
    expect(supportMessageTool.annotations.readOnlyHint).toBe(false);
    expect(supportMessageTool.annotations.consequentialHint).toBe(true);
  });

  it('execute() hands the agent client to the consent gate', async () => {
    const requestUserInteraction = vi.fn().mockResolvedValue(true);

    await supportMessageTool.execute(params, { requestUserInteraction });

    expect(requestUserInteraction).toHaveBeenCalledTimes(1);
    expect(postMessageToApi).toHaveBeenCalledTimes(1);
  });
});

describe('sendSupportMessage source rules', () => {
  it('awaits requestUserInteraction before the API call and cancels on a refusal', () => {
    expect(source).toMatch(/requestUserInteraction/);
    expect(source).toMatch(/Action canceled by user/);
    expect(source.indexOf('requestUserInteraction')).toBeLessThan(
      source.indexOf('postMessageToApi(')
    );
  });

  it('never calls fetch directly: the network call lives in the API module', () => {
    expect(source).not.toMatch(/\bfetch\(/);
  });
});
