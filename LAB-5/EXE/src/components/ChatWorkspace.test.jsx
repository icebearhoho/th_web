import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { postMessageToApi } from '../api/messages.js';
import { AppProvider } from '../context/AppProvider.jsx';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { signInWithGoogle } from '../lib/firebase.js';
import source from './ChatWorkspace.jsx?raw';
import { ChatWorkspace } from './ChatWorkspace.jsx';

vi.mock('../api/messages.js', () => ({ postMessageToApi: vi.fn() }));
vi.mock('../hooks/useAuthUser.js', () => ({ useAuthUser: vi.fn() }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ useRealtimeRoom: vi.fn() }));
vi.mock('../lib/firebase.js', () => ({ signInWithGoogle: vi.fn() }));

const ana = { uid: 'u1', displayName: 'Ana' };

const renderChat = (props) =>
  render(
    <AppProvider>
      <ChatWorkspace {...props} />
    </AppProvider>
  );

// What Pusher would call: the handler the component gave to useRealtimeRoom.
const broadcast = async (message) => {
  const handler = vi.mocked(useRealtimeRoom).mock.calls.at(-1)[1];
  await act(async () => handler(message));
};

beforeEach(() => {
  vi.mocked(useAuthUser).mockReturnValue(null);
  vi.mocked(postMessageToApi).mockResolvedValue({ _id: 'x' });
});

describe('ChatWorkspace: realtime wiring', () => {
  it('subscribes to the lobby room by default and to the given room otherwise', () => {
    renderChat();
    expect(vi.mocked(useRealtimeRoom).mock.calls.at(-1)[0]).toBe('lobby');

    renderChat({ roomId: 'room-7' });
    expect(vi.mocked(useRealtimeRoom).mock.calls.at(-1)[0]).toBe('room-7');
  });

  it('shows a broadcast message with its sender, in arrival order', async () => {
    renderChat();
    await broadcast({ _id: 'm1', text: 'first words', senderName: 'Ana' });
    await broadcast({ _id: 'm2', text: 'second words', senderName: 'Bao' });

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Ana');
    expect(items[0]).toHaveTextContent('first words');
    expect(items[1]).toHaveTextContent('Bao');
    expect(items[1]).toHaveTextContent('second words');
  });

  it('shows a re-delivered broadcast only once', async () => {
    renderChat();
    await broadcast({ _id: 'm1', text: 'once', senderName: 'Ana' });
    await broadcast({ _id: 'm1', text: 'once', senderName: 'Ana' });

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('drops the old messages when the room changes', async () => {
    const view = renderChat({ roomId: 'room-1' });
    await broadcast({ _id: 'm1', text: 'old room', senderName: 'Ana' });
    expect(screen.getByText('old room')).toBeInTheDocument();

    view.rerender(
      <AppProvider>
        <ChatWorkspace roomId="room-2" />
      </AppProvider>
    );

    await waitFor(() => expect(screen.queryByText('old room')).not.toBeInTheDocument());
  });
});

describe('ChatWorkspace: accessibility', () => {
  it('announces new messages politely through a labelled log region', () => {
    renderChat();
    const log = screen.getByRole('log', { name: 'Chat messages' });
    expect(log).toHaveAttribute('aria-live', 'polite');
  });

  it('shows an empty-state line while there are no messages', () => {
    renderChat();
    expect(screen.getByText('No messages yet.')).toBeInTheDocument();
  });

  it('renders message text as plain text, never as HTML', async () => {
    renderChat();
    await broadcast({ _id: 'm1', text: '<img src=x onerror=alert(1)>', senderName: 'Eve' });

    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
    expect(source).not.toMatch(/dangerouslySetInnerHTML/);
  });
});

describe('ChatWorkspace: signed out', () => {
  it('offers Google sign-in and no composer, but still shows the log', () => {
    renderChat();
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Message' })).not.toBeInTheDocument();
    expect(screen.getByRole('log', { name: 'Chat messages' })).toBeInTheDocument();
  });

  it('starts the Google popup when the button is clicked (Firebase loads on demand)', async () => {
    vi.mocked(signInWithGoogle).mockResolvedValue({});
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }));
    await waitFor(() => expect(signInWithGoogle).toHaveBeenCalledTimes(1));
  });

  it('shows an alert when the popup is closed or fails', async () => {
    vi.mocked(signInWithGoogle).mockRejectedValue(new Error('popup closed'));
    renderChat();
    fireEvent.click(screen.getByRole('button', { name: 'Sign in with Google' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in failed. Try again.');
  });

  it('never imports firebase statically, so importing the component starts nothing', () => {
    expect(source).not.toMatch(/from '\.\.\/lib\/firebase\.js'/);
  });
});

describe('ChatWorkspace: signed in', () => {
  beforeEach(() => {
    vi.mocked(useAuthUser).mockReturnValue(ana);
  });

  it('shows the composer and hides the sign-in button', () => {
    renderChat();
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign in with Google' })).not.toBeInTheDocument();
  });

  it('keeps Send disabled while the text is empty or only spaces', () => {
    renderChat();
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toBeDisabled();

    fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: '   ' } });
    expect(send).toBeDisabled();

    fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: 'hi' } });
    expect(send).toBeEnabled();
  });

  it('posts the trimmed text to the room, then clears the box', async () => {
    renderChat({ roomId: 'room-7' });
    const box = screen.getByRole('textbox', { name: 'Message' });
    fireEvent.change(box, { target: { value: '  stand with them  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(postMessageToApi).toHaveBeenCalledWith('room-7', 'stand with them');
    await waitFor(() => expect(box).toHaveValue(''));
  });

  it('does not add the message itself: it appears only when the broadcast arrives', async () => {
    renderChat();
    fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: 'hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(postMessageToApi).toHaveBeenCalledTimes(1));
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);

    await broadcast({ _id: 'm1', text: 'hello', senderName: 'Ana' });
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('keeps the text and shows an alert when the send fails', async () => {
    vi.mocked(postMessageToApi).mockRejectedValue(new Error('Request failed: 429'));
    renderChat();
    const box = screen.getByRole('textbox', { name: 'Message' });
    fireEvent.change(box, { target: { value: 'try again' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not send your message. Try again.');
    expect(box).toHaveValue('try again');
  });
});
