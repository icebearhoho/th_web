import { fileURLToPath } from 'node:url';
import { initializeApp } from 'firebase-admin/app';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { startMessageStream } from './changeStream.js';
import { Message } from './models/Message.js';

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing');
}

for (const name of [
  'PUSHER_APP_ID',
  'PUSHER_SECRET',
  'VITE_PUSHER_KEY',
  'VITE_PUSHER_CLUSTER',
  'VITE_FIREBASE_PROJECT_ID',
]) {
  if (!process.env[name]) throw new Error(`${name} missing (see .env.example)`);
}

// Token verification only needs the project id: it checks Google's public keys.
initializeApp({ projectId: process.env.VITE_FIREBASE_PROJECT_ID });

// Mongoose 8: no connection flags and no callbacks, just await.
await mongoose.connect(process.env.MONGODB_URI);

// Loaded after the checks above, so a missing key gives a clear message.
const { pusher } = await import('./pusher.js');
startMessageStream({ Message, pusher });

const port = process.env.PORT || 3001;
const production = process.env.NODE_ENV === 'production';
const app = createApp({
  // The host builds with `npm run build`; the same service then serves dist.
  staticDir: production ? fileURLToPath(new URL('../dist', import.meta.url)) : undefined,
  trustProxy: production ? 1 : false,
});
app.listen(port, () => {
  console.log(`Reels API listening on http://localhost:${port}`);
});
