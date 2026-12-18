import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { onAuthStateChanged } from 'firebase/auth';

const unsubscribeSpy = vi.fn();
let latestCallback: ((user: unknown) => void) | null = null;

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth: unknown, cb: (user: unknown) => void) => {
    latestCallback = cb;
    return unsubscribeSpy;
  }),
}));

vi.mock('../lib/firebase', () => ({
  auth: { name: 'mock-auth' },
}));

describe('useAuthUser (kills legacy keystroke auth storm — Ex 0.1)', () => {
  it('subscribes to onAuthStateChanged once on mount and updates user state', async () => {
    const { useAuthUser } = await import('./useAuthUser');
    const { result, rerender, unmount } = renderHook(
      ({ draftUsername }: { draftUsername: string }) => {
        void draftUsername;
        return useAuthUser();
      },
      { initialProps: { draftUsername: '' } },
    );

    expect(result.current.user).toBeNull();
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);

    // Simulate keystrokes re-rendering the host component — must NOT re-subscribe.
    rerender({ draftUsername: 'H' });
    rerender({ draftUsername: 'Hi' });
    rerender({ draftUsername: 'Himass' });
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);

    act(() => {
      latestCallback?.({
        uid: 'uid-himass',
        email: 'himass@uit.edu.vn',
        displayName: 'Himass',
      });
    });

    expect(result.current.user).toEqual({
      uid: 'uid-himass',
      email: 'himass@uit.edu.vn',
      displayName: 'Himass',
    });
    expect(result.current.loading).toBe(false);

    unmount();
    expect(unsubscribeSpy).toHaveBeenCalledTimes(1);
  });

  it('source enforces strict empty dependency array [] in useEffect', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/hooks/useAuthUser.ts'), 'utf8');
    expect(source).toMatch(/useEffect\([\s\S]*?,\s*\[\s*\]\s*\)/);
    expect(source).not.toMatch(/\[\s*user\s*,\s*username\s*\]/);
  });
});
