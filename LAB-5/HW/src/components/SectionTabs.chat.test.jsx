import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../context/AppProvider.jsx';
import { SectionTabs } from './SectionTabs.jsx';

vi.mock('./ReelsSection.jsx', () => ({ ReelsSection: () => <p>reels stub</p> }));
vi.mock('../hooks/useAuthUser.js', () => ({ useAuthUser: () => null }));
vi.mock('../hooks/useRealtimeRoom.js', () => ({ useRealtimeRoom: vi.fn() }));
vi.mock('../lib/firebase.js', () => ({ signInWithGoogle: vi.fn() }));

describe('SectionTabs: Chat tab', () => {
  it('has a third tab named Chat', () => {
    render(
      <AppProvider>
        <SectionTabs />
      </AppProvider>
    );
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Reels', 'Evidence', 'Chat']);
  });

  it('shows the chat workspace only after the Chat tab is selected', () => {
    render(
      <AppProvider>
        <SectionTabs />
      </AppProvider>
    );
    expect(screen.queryByRole('log', { name: 'Chat messages' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Chat' }));

    expect(screen.getByRole('tab', { name: 'Chat' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('log', { name: 'Chat messages' })).toBeInTheDocument();
  });
});
