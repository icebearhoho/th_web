import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Auth,
  type UserCredential,
} from 'firebase/auth';
import type { LoginCredentials, RegisterPayload } from '../schemas/auth';

// Firebase v10+ Modular SDK: tree-shakeable imports, zero v8 namespaces.
// All credentials are strictly isolated in Vite client environment variables (VITE_*).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

export const auth: Auth | null = app ? getAuth(app) : null;

function requireAuth(): Auth {
  if (!auth) {
    throw new Error('Firebase is not configured. Copy .env.example to .env and set VITE_FIREBASE_* keys.');
  }
  return auth;
}

export function loginWithEmail(credentials: LoginCredentials): Promise<UserCredential> {
  return signInWithEmailAndPassword(requireAuth(), credentials.email, credentials.password);
}

export async function registerWithEmail(payload: RegisterPayload): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(
    requireAuth(),
    payload.email,
    payload.password,
  );
  await updateProfile(credential.user, { displayName: payload.username });
  return credential;
}

export function logoutUser(): Promise<void> {
  return signOut(requireAuth());
}
