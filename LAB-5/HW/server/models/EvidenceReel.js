import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    // Audio-video offset in milliseconds, shown by the telemetry HUD.
    syncOffsetMs: { type: Number, default: 0 },
    // Numeric counter (the legacy `likes: String` is gone). Never negative.
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel =
  mongoose.models.EvidenceReel || mongoose.model('EvidenceReel', evidenceReelSchema);
