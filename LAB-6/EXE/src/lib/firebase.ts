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
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth: Auth = getAuth(app);

export function loginWithEmail(credentials: LoginCredentials): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, credentials.email, credentials.password);
}

export async function registerWithEmail(payload: RegisterPayload): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
  await updateProfile(credential.user, { displayName: payload.username });
  return credential;
}

export function logoutUser(): Promise<void> {
  return signOut(auth);
}
