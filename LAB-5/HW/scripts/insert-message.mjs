// Live check for slide 14: writes one message straight into MongoDB (no HTTP, no
// token) so the change stream has an insert to broadcast.
// Usage: npm run insert-message -- <roomId> "<text>"
import mongoose from 'mongoose';
import { Message } from '../server/models/Message.js';

const [roomId = 'community-appeal-hub', text = 'Hello from the change stream'] =
  process.argv.slice(2);

await mongoose.connect(process.env.MONGODB_URI);
const saved = await Message.create({
  roomId,
  senderUid: 'script-uid',
  senderName: 'Live check',
  text,
});
console.log(`Inserted ${saved._id} into room ${roomId}`);
await mongoose.disconnect();
