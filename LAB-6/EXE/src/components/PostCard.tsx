import { BadgeCheck, Heart, Share2, ShieldCheck } from 'lucide-react';
import type { PostProps } from '../types/feed';

export interface PostCardProps {
  post: PostProps;
  onToggleLike: (postId: string) => void;
  onToggleVerify: (postId: string) => void;
  onShare: (postId: string) => void;
}

export function PostCard({ post, onToggleLike, onToggleVerify, onShare }: PostCardProps) {
  const liked = Boolean(post.liked);
  const verifiedByMe = Boolean(post.verifiedByMe);

  const likeLabel = liked
    ? `Unlike post by ${post.author} (${post.likes} likes)`
    : `Like post by ${post.author} (${post.likes} likes)`;

  const verifyLabel = verifiedByMe
    ? `Remove verification on evidence by ${post.author} (${post.verifications} verifications)`
    : `Verify evidence by ${post.author} (${post.verifications} verifications)`;

  const shareLabel = `Share evidence by ${post.author} (${post.shares} shares)`;

  return (
    <article className="post-card" aria-labelledby={`post-author-${post._id}`}>
      <header className="post-card__header">
        <div className="post-card__avatar" aria-hidden="true">
          {post.author.slice(0, 2).toUpperCase()}
        </div>
        <div className="post-card__meta">
          <div className="post-card__author-row">
            <h3 id={`post-author-${post._id}`} className="post-card__author">
              {post.author}
            </h3>
            <span className={`role-chip role-chip--${post.authorRole.toLowerCase()}`}>
              {post.authorRole}
            </span>
            {post.verified && (
              <span className="verified-badge" title="Moderator Verified Dossier">
                <BadgeCheck size={15} aria-hidden="true" />
                <span>Verified</span>
              </span>
            )}
          </div>
          <p className="post-card__submeta">
            <span className="match-tag">{post.matchTag}</span>
            <span aria-hidden="true">·</span>
            <time>{post.timestamp}</time>
          </p>
        </div>
      </header>

      <p className="post-card__caption">{post.caption}</p>

      {post.imageUrl && (
        <figure className="post-card__media">
          <img
            src={post.imageUrl}
            alt={post.imageAlt ?? `Evidence media submitted by ${post.author}`}
            className="post-card__image"
            loading="lazy"
          />
        </figure>
      )}

      <footer className="post-card__actions" role="group" aria-label={`Actions for ${post.author}'s dossier`}>
        <button
          type="button"
          className={`post-action-btn ${liked ? 'post-action-btn--liked' : ''}`}
          aria-pressed={liked}
          aria-label={likeLabel}
          onClick={() => onToggleLike(post._id)}
        >
          <Heart size={18} aria-hidden="true" />
          <span>Like</span>
          <span className="post-action-btn__count">{post.likes}</span>
        </button>

        <button
          type="button"
          className={`post-action-btn ${verifiedByMe ? 'post-action-btn--verified' : ''}`}
          aria-pressed={verifiedByMe}
          aria-label={verifyLabel}
          onClick={() => onToggleVerify(post._id)}
        >
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Verify</span>
          <span className="post-action-btn__count">{post.verifications}</span>
        </button>

        <button
          type="button"
          className="post-action-btn"
          aria-label={shareLabel}
          onClick={() => onShare(post._id)}
        >
          <Share2 size={18} aria-hidden="true" />
          <span>Share</span>
          <span className="post-action-btn__count">{post.shares}</span>
        </button>
      </footer>
    </article>
  );
}
