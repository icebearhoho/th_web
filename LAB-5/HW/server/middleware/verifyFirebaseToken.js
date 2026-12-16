import { getAuth } from 'firebase-admin/auth';

// Express 5 guard: blocks a request before anything reaches MongoDB unless it
// carries a valid Firebase ID token ("Authorization: Bearer <token>").
export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }

  let decoded;
  try {
    decoded = await getAuth().verifyIdToken(authHeader.slice('Bearer '.length));
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.user = decoded;
  next();
}
