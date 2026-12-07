import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { onAuthStateChanged } from 'firebase/auth';
import { useAuthUser } from './useAuthUser.js';

vi.mock('../lib/firebase.js', () => ({ auth: { name: 'auth-instance' } }));
vi.mock('firebase/auth', () => ({ onAuthStateChanged: vi.fn() }));

describe('useAuthUser', () => {
  it('starts signed out, then follows onAuthStateChanged', async () => {
    let notify;
    vi.mocked(onAuthStateChanged).mockImplementation((_auth, callback) => {
      notify = callback;
      return vi.fn();
    });

    const { result } = renderHook(() => useAuthUser());
    expect(result.current).toBeNull();

    await waitFor(() => expect(onAuthStateChanged).toHaveBeenCalledTimes(1));
    expect(vi.mocked(onAuthStateChanged).mock.calls[0][0]).toEqual({ name: 'auth-instance' });

    act(() => notify({ uid: 'u1', displayName: 'Ana' }));
    expect(result.current).toEqual({ uid: 'u1', displayName: 'Ana' });

    act(() => notify(null));
    expect(result.current).toBeNull();
  });

  it('unsubscribes from auth changes on unmount', async () => {
    const unsubscribe = vi.fn();
    vi.mocked(onAuthStateChanged).mockReturnValue(unsubscribe);

    const { unmount } = renderHook(() => useAuthUser());
    await waitFor(() => expect(onAuthStateChanged).toHaveBeenCalledTimes(1));
    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('never subscribes when it unmounts before Firebase has loaded', async () => {
    const { unmount } = renderHook(() => useAuthUser());
    unmount();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onAuthStateChanged).not.toHaveBeenCalled();
  });
});
