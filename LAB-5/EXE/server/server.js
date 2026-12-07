import mongoose from 'mongoose';
import { createApp } from './app.js';

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing');
}

// Mongoose 8: no connection flags and no callbacks, just await.
await mongoose.connect(process.env.MONGODB_URI);

const port = process.env.PORT || 3001;
createApp().listen(port, () => {
  console.log(`Reels API listening on http://localhost:${port}`);
});
