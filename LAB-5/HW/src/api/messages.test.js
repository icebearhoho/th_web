import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postMessageToApi } from './messages.js';

const { auth } = vi.hoisted(() => ({ auth: { currentUser: null } }));

vi.mock('../lib/firebase.js', () => ({ auth }));

let fetchMock;

beforeEach(() => {
  auth.currentUser = { getIdToken: vi.fn().mockResolvedValue('id-token-123') };
  fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 201,
    json: () => Promise.resolve({ _id: 'm1', text: 'hi' }),
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('postMessageToApi', () => {
  it('refuses to send anything when nobody is signed in', async () => {
    auth.currentUser = null;
    await expect(postMessageToApi('lobby', 'hi')).rejects.toThrow(/sign in/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('POSTs the text to the room with the Firebase ID token as a Bearer header', async () => {
    await postMessageToApi('lobby', 'hi');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v2/rooms/lobby/messages');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer id-token-123');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ text: 'hi' });
  });

  it('sends only the text: the server takes the identity from the token', async () => {
    await postMessageToApi('lobby', 'hi');
    expect(Object.keys(JSON.parse(fetchMock.mock.calls[0][1].body))).toEqual(['text']);
  });

  it('URL-encodes the room id so it cannot escape the path', async () => {
    await postMessageToApi('a/b?x=1', 'hi');
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v2/rooms/a%2Fb%3Fx%3D1/messages');
  });

  it('returns the stored message', async () => {
    await expect(postMessageToApi('lobby', 'hi')).resolves.toEqual({ _id: 'm1', text: 'hi' });
  });

  it('throws when the server answers with an error status', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 401, json: () => Promise.resolve({}) });
    await expect(postMessageToApi('lobby', 'hi')).rejects.toThrow('401');
  });
});
