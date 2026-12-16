import mongoose from 'mongoose';

// Structured chat message: every field is typed and validated, and the sender
// identity is stored as plain strings copied from the verified Firebase token.
const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, trim: true },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// Loading a room's history oldest-first stays an index scan.
messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
