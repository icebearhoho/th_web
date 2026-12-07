import { Router } from 'express';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { Message } from '../models/Message.js';

export const messagesRouter = Router();

// The sender is whoever the verified token says, never what the client claims.
// The change stream then broadcasts the stored message to the room.
messagesRouter.post('/api/v2/rooms/:roomId/messages', verifyFirebaseToken, async (req, res) => {
  const { uid, name, email } = req.user;
  const saved = await Message.create({
    roomId: req.params.roomId,
    senderUid: uid,
    senderName: name || email || 'Anonymous',
    role: 'user',
    text: req.body?.text,
  });
  res.status(201).json(saved);
});
