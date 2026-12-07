import { Router } from 'express';
import { EvidenceReel } from '../models/EvidenceReel.js';

export const reelsRouter = Router();

// Oldest first, so the feed order never shuffles between page loads.
reelsRouter.get('/api/v2/reels', async (_req, res) => {
  const reels = await EvidenceReel.find().sort({ createdAt: 1 });
  res.status(200).json(reels);
});

// Express 5 forwards a rejected promise to the error middleware by itself.
// The $inc runs inside MongoDB as one atomic operation, so simultaneous
// clicks can never overwrite each other's count.
reelsRouter.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  const updated = await EvidenceReel.findByIdAndUpdate(
    req.params.id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );
  if (!updated) return res.status(404).json({ error: 'Reel not found' });
  res.status(200).json(updated);
});
