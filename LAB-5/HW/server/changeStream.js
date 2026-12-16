import { ROOM_IDS } from '../src/data/rooms.js';

// Bridges MongoDB inserts to Pusher: one inserted message is broadcast to every
// client subscribed to its room. Change streams need a replica set (Atlas is one).
export function startMessageStream({ Message, pusher, logger = console, retryDelayMs = 1000 }) {
  let stream;
  let timer;
  let closed = false;

  const closeStream = () => Promise.resolve(stream?.close()).catch(() => {});

  const open = () => {
    stream = Message.watch([
      { $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOM_IDS } } },
    ]);

    stream.on('change', async (change) => {
      const doc = change.fullDocument;
      try {
        // Only public fields leave the server: senderUid stays in MongoDB.
        await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
          _id: doc._id.toString(),
          text: doc.text,
          senderName: doc.senderName,
          createdAt: doc.createdAt,
        });
      } catch (err) {
        logger.error('Pusher broadcast failed', err);
      }
    });

    // Resilient recovery: drop the broken stream and re-subscribe after a delay.
    stream.on('error', (err) => {
      logger.error('Change stream error, re-subscribing', err);
      closeStream();
      if (!closed) timer = setTimeout(open, retryDelayMs);
    });
  };

  open();

  return {
    close() {
      closed = true;
      clearTimeout(timer);
      closeStream();
    },
  };
}
