import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../context/AppProvider.jsx';
import { SectionTabs } from './SectionTabs.jsx';

vi.mock('./ReelsSection.jsx', () => ({ ReelsSection: () => <p>reels stub</p> }));
vi.mock('../hooks/useAuthUser.js', () => ({ useAuthUser: () => null }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ useRealtimeRoom: vi.fn() }));
vi.mock('../lib/firebase.js', () => ({ signInWithGoogle: vi.fn() }));

describe('SectionTabs: Chat tab with rooms', () => {
  it('shows the room switcher, not a bare chat, when the Chat tab is open', () => {
    render(
      <AppProvider>
        <SectionTabs />
      </AppProvider>
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Chat' }));

    expect(screen.getByRole('navigation', { name: 'Chat rooms' })).toBeInTheDocument();
    expect(screen.getByRole('log', { name: 'Chat messages' })).toBeInTheDocument();
  });
});
