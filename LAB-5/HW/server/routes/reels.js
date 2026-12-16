import { createHash } from 'node:crypto';
import { Router } from 'express';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { AppealSignature } from '../models/AppealSignature.js';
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

// Idempotent endorsement: one signature per voter per reel.
// 1) check the reel, 2) insert the signature, 3) only then the atomic $inc.
// The unique index turns a repeat into E11000: 409 and no increment.
reelsRouter.post('/api/v2/reels/:id/signatures', verifyFirebaseToken, async (req, res) => {
  const { id } = req.params;
  if (!(await EvidenceReel.exists({ _id: id }))) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  const voterHash = createHash('sha256').update(`${req.ip}${req.user.uid}`).digest('hex');
  // A repeat voter makes this reject with E11000; the error middleware answers 409,
  // so the $inc below never runs.
  await AppealSignature.create({ reelId: id, voterHash });

  const updated = await EvidenceReel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );
  res.status(201).json(updated);
});
