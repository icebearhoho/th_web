import type { PostProps } from '../types/feed';
import { PostCard } from './PostCard';

export interface PostStreamProps {
  posts: readonly PostProps[];
  onToggleLike: (postId: string) => void;
  onToggleVerify: (postId: string) => void;
  onShare: (postId: string) => void;
}

export function PostStream({ posts, onToggleLike, onToggleVerify, onShare }: PostStreamProps) {
  if (posts.length === 0) {
    return (
      <section className="post-stream post-stream--empty" aria-label="Evidence dossier stream">
        <p className="empty-state">No evidence dossiers published yet.</p>
      </section>
    );
  }

  return (
    <section className="post-stream" aria-label="Evidence dossier stream">
      <div className="post-stream__header">
        <h2 className="section-heading">Live Match Evidence Stream</h2>
        <span className="stream-count">{posts.length} dossiers</span>
      </div>
      <div className="post-stream__list">
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onToggleLike={onToggleLike}
            onToggleVerify={onToggleVerify}
            onShare={onShare}
          />
        ))}
      </div>
    </section>
  );
}
