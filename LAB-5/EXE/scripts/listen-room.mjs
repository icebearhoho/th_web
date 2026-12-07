// Live check for slide 14: subscribes to a Pusher room like the browser hook does
// and prints every chat-message the server broadcasts. Stop with Ctrl+C.
// Usage: npm run listen -- <roomId>
import Pusher from 'pusher-js';

const roomId = process.argv[2] ?? 'community-appeal-hub';

const client = new Pusher(process.env.VITE_PUSHER_KEY, {
  cluster: process.env.VITE_PUSHER_CLUSTER,
});
const channel = client.subscribe(`room-${roomId}`);

channel.bind('pusher:subscription_succeeded', () => {
  console.log(`Listening on room-${roomId} ... (Ctrl+C to stop)`);
});
channel.bind('chat-message', (message) => {
  console.log('chat-message received:', JSON.stringify(message));
});
