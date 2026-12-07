import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';

// One socket per room. The effect depends on [roomId] only, so a new message,
// a re-render or a new onMessage identity never tears the connection down.
export function useRealtimeRoom(roomId, onMessage) {
  const handlerRef = useRef(onMessage);

  // Keeps the newest callback reachable from the socket without touching it,
  // so a strict [roomId] dependency can never leave a stale closure behind.
  useEffect(() => {
    handlerRef.current = onMessage;
  });

  useEffect(() => {
    // Keys come from the environment (see .env.example), never from source.
    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });
    const channel = client.subscribe(`room-${roomId}`);
    channel.bind('chat-message', (data) => handlerRef.current(data));

    // Mandatory teardown: prevents sockets from piling up.
    return () => {
      channel.unbind_all();
      client.unsubscribe(`room-${roomId}`);
      client.disconnect();
    };
  }, [roomId]);
}
