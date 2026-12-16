import { Router } from 'express';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { ROOM_IDS } from '../../src/data/rooms.js';
import { Message } from '../models/Message.js';

export const messagesRouter = Router();

// The sender is whoever the verified token says, never what the client claims.
// The change stream then broadcasts the stored message to the room.
messagesRouter.post('/api/v2/rooms/:roomId/messages', verifyFirebaseToken, async (req, res) => {
  // After the token check, so an unauthenticated caller learns nothing about rooms.
  if (!ROOM_IDS.includes(req.params.roomId)) {
    return res.status(404).json({ error: 'Unknown room' });
  }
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
