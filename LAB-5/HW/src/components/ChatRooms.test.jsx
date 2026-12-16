import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../context/AppProvider.jsx';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { ChatRooms } from './ChatRooms.jsx';

vi.mock('../api/messages.js', () => ({ postMessageToApi: vi.fn() }));
vi.mock('../hooks/useAuthUser.js', () => ({ useAuthUser: vi.fn() }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ useRealtimeRoom: vi.fn() }));
vi.mock('../lib/firebase.js', () => ({ signInWithGoogle: vi.fn() }));

const renderRooms = () =>
  render(
    <AppProvider>
      <ChatRooms />
    </AppProvider>
  );

const subscribedRoom = () => vi.mocked(useRealtimeRoom).mock.calls.at(-1)[0];

beforeEach(() => {
  vi.mocked(useAuthUser).mockReturnValue(null);
});

describe('ChatRooms: room switcher', () => {
  it('lists both rooms and marks the Community Appeal Hub as current', () => {
    renderRooms();
    const nav = screen.getByRole('navigation', { name: 'Chat rooms' });
    const buttons = Array.from(nav.querySelectorAll('button'));

    expect(buttons.map((button) => button.textContent)).toEqual([
      'Community Appeal Hub',
      'Hen Ho Nhung Khong Yeu',
    ]);
    expect(buttons[0]).toHaveAttribute('aria-current', 'true');
    expect(buttons[1]).not.toHaveAttribute('aria-current', 'true');
  });

  it('shows the name of the current room as the heading and subscribes to it', () => {
    renderRooms();
    expect(screen.getByRole('heading', { name: 'Community Appeal Hub' })).toBeInTheDocument();
    expect(subscribedRoom()).toBe('community-appeal-hub');
  });

  it('switches room: new heading, new subscription, new current marker', () => {
    renderRooms();
    fireEvent.click(screen.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' }));

    expect(screen.getByRole('heading', { name: 'Hen Ho Nhung Khong Yeu' })).toBeInTheDocument();
    expect(subscribedRoom()).toBe('hen-ho-nhung-khong-yeu');
    expect(screen.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' })).toHaveAttribute(
      'aria-current',
      'true'
    );
  });

  it('shows message bubbles with the contrast-checked class', async () => {
    renderRooms();
    const handler = vi.mocked(useRealtimeRoom).mock.calls.at(-1)[1];
    await act(async () => handler({ _id: 'm1', text: 'hello', senderName: 'Ana' }));

    expect(screen.getByRole('listitem')).toHaveClass('chat-bubble');
  });

  it('gives the Send button the touch-target class', () => {
    vi.mocked(useAuthUser).mockReturnValue({ uid: 'u1', displayName: 'Ana' });
    renderRooms();
    expect(screen.getByRole('button', { name: 'Send' })).toHaveClass('chat-send-btn');
  });
});

describe('ChatRooms: responsive drawer', () => {
  it('has a toggle button that starts collapsed and points at the drawer', () => {
    renderRooms();
    const toggle = screen.getByRole('button', { name: 'Rooms' });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'chat-drawer');
    expect(screen.getByRole('navigation', { name: 'Chat rooms' })).toHaveAttribute('id', 'chat-drawer');
  });

  it('opens and closes the drawer with the toggle, keeping aria-expanded in sync', () => {
    renderRooms();
    const toggle = screen.getByRole('button', { name: 'Rooms' });
    const drawer = screen.getByRole('navigation', { name: 'Chat rooms' });

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(drawer).toHaveAttribute('data-open', 'true');

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(drawer).toHaveAttribute('data-open', 'false');
  });

  it('closes the drawer after a room is picked', () => {
    renderRooms();
    fireEvent.click(screen.getByRole('button', { name: 'Rooms' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hen Ho Nhung Khong Yeu' }));

    expect(screen.getByRole('button', { name: 'Rooms' })).toHaveAttribute('aria-expanded', 'false');
  });
});
