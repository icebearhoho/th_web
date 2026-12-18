import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';
import { postSchema, type PostProps } from '../types/feed';

export interface UsePusherDeltaOptions {
  channelName: string;
  eventName: string;
  onDelta: (post: PostProps) => void;
}

// Pure delta merger: prepends new posts and deduplicates by stable _id without mutating inputs.
export function mergePostDelta(existing: readonly PostProps[], incoming: PostProps): PostProps[] {
  const exists = existing.some((item) => item._id === incoming._id);
  if (!exists) {
    return [incoming, ...existing];
  }
  return existing.map((item) => (item._id === incoming._id ? { ...item, ...incoming } : item));
}

// Subscribes to real-time Pusher deltas without triggering full collection refetches.
// Enforces explicit channel.unbind_all() and pusher.disconnect() cleanup on unmount.
export function usePusherDelta({ channelName, eventName, onDelta }: UsePusherDeltaOptions): void {
  const onDeltaRef = useRef(onDelta);

  useEffect(() => {
    onDeltaRef.current = onDelta;
  });

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER || 'ap1';

    if (!pusherKey) {
      return;
    }

    const pusher = new Pusher(pusherKey, { cluster: pusherCluster });
    const channel = pusher.subscribe(channelName);

    channel.bind(eventName, (rawPayload: unknown) => {
      const parsed = postSchema.safeParse(rawPayload);
      if (parsed.success) {
        onDeltaRef.current(parsed.data);
      }
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [channelName, eventName]);
}
