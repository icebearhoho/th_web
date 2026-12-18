import mongoose from 'mongoose';
import { createApp } from './app.ts';

const PORT = Number(process.env.PORT) || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

async function startServer(): Promise<void> {
  if (MONGODB_URI) {
    // Mongoose 8 native connection — zero deprecated options.
    await mongoose.connect(MONGODB_URI);
  }

  const app = createApp({
    enableLocalStoragePut: !process.env.R2_UPLOAD_BASE_URL,
  });

  app.listen(PORT, () => {
    process.stdout.write(`Lab 6 Express 5 API listening on http://localhost:${PORT}\n`);
  });
}

void startServer();
