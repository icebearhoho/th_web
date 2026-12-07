import express from 'express';
import { reelsRouter } from './routes/reels.js';

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(reelsRouter);

  // Error middleware: receives every rejected promise from the async routes.
  app.use((err, _req, res, _next) => {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid reel id' });
    }
    res.status(500).json({ error: 'Internal Server Error' });
  });

  return app;
}
