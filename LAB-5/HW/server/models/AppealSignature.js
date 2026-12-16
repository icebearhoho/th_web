import mongoose from 'mongoose';

// One signature per voter per reel. Only a one-way hash of the voter is stored,
// never the uid or the IP address.
const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    voterHash: { type: String, required: true },
  },
  { timestamps: true }
);

// The database enforces the rule: a second insert for the same pair fails with E11000.
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature =
  mongoose.models.AppealSignature || mongoose.model('AppealSignature', appealSignatureSchema);
