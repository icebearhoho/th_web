import { postMessageToApi } from '../api/messages.js';
import { getModelContext } from '../lib/webmcp.js';

const MAX_MESSAGE_LENGTH = 1000;

function checkInput(input) {
  const { roomId, message } = input ?? {};
  if (typeof roomId !== 'string' || !roomId.trim()) {
    throw new Error('roomId must be a non-empty string');
  }
  if (typeof message !== 'string' || !message.trim()) {
    throw new Error('message must be a non-empty string');
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new Error(`message is longer than ${MAX_MESSAGE_LENGTH} characters`);
  }
}

// Human-in-the-loop gate. The agent's own client wins; modelContext is the
// fallback. With neither, the tool fails closed: no way to ask, no message sent.
export async function askHuman(prompt, client) {
  const modelContext = getModelContext();
  const owner = client?.requestUserInteraction ? client : modelContext;
  if (typeof owner?.requestUserInteraction !== 'function') {
    throw new Error('Human confirmation is unavailable, so nothing was sent');
  }
  return owner.requestUserInteraction({ type: 'confirm', prompt });
}

// A state-mutating tool: it must await the human BEFORE any network request.
export async function sendSupportMessage(input, client) {
  checkInput(input);
  const { roomId, message } = input;

  // The prompt shows the exact text, so an injected instruction cannot hide in it.
  const confirmed = await askHuman(`Post public appeal to room ${roomId}: "${message}"?`, client);
  if (!confirmed) throw new Error('Action canceled by user');

  return postMessageToApi(roomId, message);
}

export const supportMessageTool = {
  name: 'sendSupportMessage',
  description: 'Post a public appeal message to a chat room. The user is asked to confirm first.',
  inputSchema: {
    type: 'object',
    properties: {
      roomId: { type: 'string' },
      message: { type: 'string' },
    },
    required: ['roomId', 'message'],
  },
  annotations: { readOnlyHint: false, consequentialHint: true },
  execute: (params, client) => sendSupportMessage(params, client),
};
