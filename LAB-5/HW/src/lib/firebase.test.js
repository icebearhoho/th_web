import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup } from 'firebase/auth';

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({ name: 'mock-app' })),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ name: 'mock-auth' })),
  GoogleAuthProvider: class GoogleAuthProvider {
    providerId = 'google.com';
  },
  signInWithPopup: vi.fn(),
}));

const source = readFileSync(resolve(process.cwd(), 'src/lib/firebase.js'), 'utf8');

let firebase;
// Vitest 5 clears mock call history before every test (clearMocks: true), so the
// calls made while firebase.js loads are copied right after the import.
let initCalls;
let authCalls;

beforeAll(async () => {
  vi.stubEnv('VITE_FIREBASE_API_KEY', 'test-api-key');
  vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'test.firebaseapp.com');
  vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'test-project');
  vi.stubEnv('VITE_FIREBASE_APP_ID', 'test-app-id');
  firebase = await import('./firebase.js');
  initCalls = [...vi.mocked(initializeApp).mock.calls];
  authCalls = [...vi.mocked(getAuth).mock.calls];
});

describe('firebase.js (Firebase v10+ modular SDK)', () => {
  it('initializes the app once, with the config read from import.meta.env', () => {
    expect(initCalls).toEqual([
      [
        {
          apiKey: 'test-api-key',
          authDomain: 'test.firebaseapp.com',
          projectId: 'test-project',
          appId: 'test-app-id',
        },
      ],
    ]);
  });

  it('exports auth from getAuth(app)', () => {
    expect(authCalls).toEqual([[{ name: 'mock-app' }]]);
    expect(firebase.auth).toEqual({ name: 'mock-auth' });
  });

  it('exports a Google provider instance', () => {
    expect(firebase.googleProvider).toBeInstanceOf(GoogleAuthProvider);
  });

  it('signInWithGoogle opens the popup with auth and the Google provider', async () => {
    const credential = { user: { uid: 'u1' } };
    vi.mocked(signInWithPopup).mockResolvedValue(credential);

    await expect(firebase.signInWithGoogle()).resolves.toBe(credential);
    expect(signInWithPopup).toHaveBeenCalledWith(firebase.auth, firebase.googleProvider);
  });
});

describe('firebase.js source rules (slide 13)', () => {
  it('uses only the modular imports, with no v8 namespace or compat layer', () => {
    expect(source).toMatch(/from ['"]firebase\/app['"]/);
    expect(source).toMatch(/from ['"]firebase\/auth['"]/);
    expect(source).not.toMatch(/firebase\.initializeApp/);
    expect(source).not.toMatch(/firebase\.auth\(/);
    expect(source).not.toMatch(/firebase\/compat/);
    expect(source).not.toMatch(/from ['"]firebase['"]/);
  });

  it('reads every config value from import.meta.env and hardcodes no key', () => {
    for (const name of [
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_APP_ID',
    ]) {
      expect(source).toMatch(new RegExp(`import\\.meta\\.env\\.${name}`));
    }
    expect(source).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/);
  });
});
