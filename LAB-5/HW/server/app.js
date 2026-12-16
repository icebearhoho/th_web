import { resolve } from 'node:path';
import express from 'express';
import { createRateLimiters, LIMITS } from './rateLimit.js';
import { messagesRouter } from './routes/messages.js';
import { reelsRouter } from './routes/reels.js';
import { telemetryRouter } from './routes/telemetry.js';

// staticDir: the built React app, served in production so one service answers
// both the pages and /api on the same origin. trustProxy: how many proxy hops
// the host puts in front, so req.ip (rate limits, voter hash) is the real client.
export function createApp({ limits = LIMITS, staticDir, trustProxy = false } = {}) {
  const app = express();
  if (trustProxy) app.set('trust proxy', trustProxy);

  // Limiters come first: a blocked request must cost nothing, so it is rejected
  // before the body parser, the token check and MongoDB.
  const limiters = createRateLimiters(limits);
  app.get('/api/v2/reels', limiters.read);
  app.get('/api/v2/reels/:id/telemetry', limiters.read);
  app.patch('/api/v2/reels/:id/endorse', limiters.endorse);
  app.post('/api/v2/reels/:id/signatures', limiters.endorse);
  app.post('/api/v2/rooms/:roomId/messages', limiters.message);

  app.use(express.json());
  app.use(reelsRouter);
  app.use(telemetryRouter);
  app.use(messagesRouter);

  if (staticDir) {
    app.use(express.static(staticDir));
    // A refresh on a page route still gets the app. An unknown /api path stays a 404.
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
      res.sendFile(resolve(staticDir, 'index.html'));
    });
  }

  // Error middleware: receives every rejected promise from the async routes.
  app.use((err, _req, res, _next) => {
    // The unique index on { reelId, voterHash } rejects a repeat signature.
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Already signed' });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid reel id' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Invalid message' });
    }
    // express.json() tags an unparseable body: that is the client's mistake, not a crash.
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
    res.status(500).json({ error: 'Internal Server Error' });
  });

  return app;
}
