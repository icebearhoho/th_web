import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing');
}

const profileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  bio: { type: String, required: true },
  tag: { type: String, required: true },
});

const swipeSchema = new mongoose.Schema({
  profileId: { type: String, required: true },
  type: { type: String, enum: ['LIKE', 'PASS', 'SUPERLIKE'], required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);
export const Swipe = mongoose.models.Swipe || mongoose.model('Swipe', swipeSchema);

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/profiles', async (_req, res) => {
    try {
      const profiles = await Profile.find().lean();
      res.json(profiles);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/swipe', async (req, res) => {
    try {
      const record = await Swipe.create(req.body);
      res.status(201).json(record);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const port = process.env.PORT || 3001;
  await mongoose.connect(process.env.MONGODB_URI);
  const app = createApp();
  app.listen(port, () => {
    console.log(`HW2 Swipe Server listening on http://localhost:${port}`);
  });
}
