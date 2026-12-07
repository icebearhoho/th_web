import express from 'express';
import { messagesRouter } from './routes/messages.js';
import { reelsRouter } from './routes/reels.js';

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(reelsRouter);
  app.use(messagesRouter);

  // Error middleware: receives every rejected promise from the async routes.
  app.use((err, _req, res, _next) => {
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
