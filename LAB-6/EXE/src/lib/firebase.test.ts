import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({ name: 'mock-app' })),
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({ name: 'mock-auth' })),
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  updateProfile: vi.fn(),
  signOut: vi.fn(),
}));

let firebaseModule: typeof import('./firebase');
let initCalls: unknown[][];
let authCalls: unknown[][];

beforeAll(async () => {
  vi.stubEnv('VITE_FIREBASE_API_KEY', 'test-api-key');
  vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'test.firebaseapp.com');
  vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'test-project');
  vi.stubEnv('VITE_FIREBASE_APP_ID', 'test-app-id');
  firebaseModule = await import('./firebase');
  initCalls = [...vi.mocked(initializeApp).mock.calls];
  authCalls = [...vi.mocked(getAuth).mock.calls];
});

describe('firebase.ts (Firebase v10+ Modular SDK — Ex 0.1)', () => {
  it('initializes once using VITE_FIREBASE_* environment variables', () => {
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
    expect(authCalls).toEqual([[{ name: 'mock-app' }]]);
  });

  it('loginWithEmail delegates to modular signInWithEmailAndPassword', async () => {
    const credential = { user: { uid: 'u-1', email: 'himass@uit.edu.vn', displayName: 'Himass' } };
    vi.mocked(signInWithEmailAndPassword).mockResolvedValue(credential as never);

    const result = await firebaseModule.loginWithEmail({
      email: 'himass@uit.edu.vn',
      password: 'secret-password',
    });

    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      firebaseModule.auth,
      'himass@uit.edu.vn',
      'secret-password',
    );
    expect(result).toBe(credential);
  });

  it('registerWithEmail creates the user and updates displayName via modular updateProfile', async () => {
    const user = { uid: 'u-2', email: 'tanvuu@uit.edu.vn', displayName: null };
    const credential = { user };
    vi.mocked(createUserWithEmailAndPassword).mockResolvedValue(credential as never);
    vi.mocked(updateProfile).mockResolvedValue(undefined);

    const result = await firebaseModule.registerWithEmail({
      username: 'TanVuu',
      email: 'tanvuu@uit.edu.vn',
      password: 'secret-password',
    });

    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
      firebaseModule.auth,
      'tanvuu@uit.edu.vn',
      'secret-password',
    );
    expect(updateProfile).toHaveBeenCalledWith(user, { displayName: 'TanVuu' });
    expect(result).toBe(credential);
  });

  it('logoutUser calls modular signOut(auth)', async () => {
    vi.mocked(signOut).mockResolvedValue(undefined);
    await firebaseModule.logoutUser();
    expect(signOut).toHaveBeenCalledWith(firebaseModule.auth);
  });

  it('source rules: modular imports only and zero hardcoded API keys', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/lib/firebase.ts'), 'utf8');
    expect(source).toMatch(/from ['"]firebase\/app['"]/);
    expect(source).toMatch(/from ['"]firebase\/auth['"]/);
    expect(source).not.toMatch(/firebase\.auth\(/);
    expect(source).not.toMatch(/firebase\.initializeApp/);
    expect(source).not.toMatch(/firebase\/compat/);
    expect(source).not.toMatch(/from ['"]firebase['"]/);
    expect(source).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/);
    for (const key of [
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_APP_ID',
    ]) {
      expect(source).toMatch(new RegExp(`import\\.meta\\.env\\.${key}`));
    }
  });
});
