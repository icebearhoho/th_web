import { Router } from 'express';
import { EvidenceReel } from '../models/EvidenceReel.js';

export const telemetryRouter = Router();

// Read-only. Only the three telemetry metrics leave the server, not the whole reel.
telemetryRouter.get('/api/v2/reels/:id/telemetry', async (req, res) => {
  const reel = await EvidenceReel.findById(req.params.id);
  if (!reel) return res.status(404).json({ error: 'Reel not found' });
  const { fps, verticalRecoilDeg, syncOffsetMs = 0 } = reel;
  res.status(200).json({ fps, verticalRecoilDeg, syncOffsetMs });
});
