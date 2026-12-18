import type { NextFunction, Request, Response } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface VerifiedUser {
  uid: string;
  email?: string;
  name?: string;
}

export type TokenVerifier = (idToken: string) => Promise<VerifiedUser>;

export interface AuthenticatedRequest extends Request {
  user?: VerifiedUser;
}

async function defaultVerifyFirebaseToken(idToken: string): Promise<VerifiedUser> {
  if (getApps().length === 0) {
    initializeApp({
      projectId: process.env.VITE_FIREBASE_PROJECT_ID ?? process.env.FIREBASE_PROJECT_ID,
    });
  }
  const decoded = await getAuth().verifyIdToken(idToken);
  return {
    uid: decoded.uid,
    email: decoded.email,
    name: typeof decoded.name === 'string' ? decoded.name : undefined,
  };
}

export function createVerifyFirebaseToken(verifyToken: TokenVerifier = defaultVerifyFirebaseToken) {
  return async function verifyFirebaseToken(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or malformed Authorization Bearer token.' });
      return;
    }

    const idToken = header.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({ error: 'Empty Bearer token.' });
      return;
    }

    try {
      req.user = await verifyToken(idToken);
      next();
    } catch {
      res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
    }
  };
}
