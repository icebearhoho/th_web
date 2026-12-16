import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postMessageToApi } from '../api/messages.js';
import { AppProvider } from '../context/AppProvider.jsx';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { useWebMcpChatTools } from '../hooks/useWebMcpChatTools.js';
import { ChatWorkspace } from './ChatWorkspace.jsx';

vi.mock('../api/messages.js', () => ({ postMessageToApi: vi.fn() }));
vi.mock('../hooks/useAuthUser.js', () => ({ useAuthUser: vi.fn() }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ useRealtimeRoom: vi.fn() }));
vi.mock('../lib/firebase.js', () => ({ signInWithGoogle: vi.fn() }));

const registerTool = vi.fn();

function Harness() {
  useWebMcpChatTools();
  return <ChatWorkspace />;
}

const stageDraft = async (summary) => {
  const tool = registerTool.mock.calls.map(([t]) => t).find((t) => t.name === 'draftCommunityAppeal');
  await act(async () => {
    await tool.execute(
      { reelId: 'reel-1', verifiedData: { summary } },
      { requestUserInteraction: vi.fn().mockResolvedValue(true) }
    );
  });
};

beforeEach(() => {
  registerTool.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(document, 'modelContext', { value: { registerTool }, configurable: true });
  vi.mocked(useAuthUser).mockReturnValue({ uid: 'u1', displayName: 'Ana' });
  vi.mocked(postMessageToApi).mockResolvedValue({ _id: 'x' });
});

afterEach(() => {
  delete document.modelContext;
});

describe('ChatWorkspace: agent appeal draft', () => {
  const renderChat = () =>
    render(
      <AppProvider>
        <Harness />
      </AppProvider>
    );

  it('shows no draft note before an agent stages anything', () => {
    renderChat();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('fills the composer with the staged draft and labels it, without sending it', async () => {
    renderChat();
    await stageDraft('Handcam shows the ban came late');

    expect(screen.getByRole('textbox', { name: 'Message' }).value).toContain('Handcam shows the ban came late');
    expect(screen.getByRole('status')).toHaveTextContent(/agent draft/i);
    expect(postMessageToApi).not.toHaveBeenCalled();
  });

  it('lets the human edit the draft, sends only what they approve, then clears the note', async () => {
    renderChat();
    await stageDraft('Handcam shows the ban came late');

    fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), {
      target: { value: 'Edited by me' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(postMessageToApi).toHaveBeenCalledWith('lobby', 'Edited by me'));
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('');
  });
});
