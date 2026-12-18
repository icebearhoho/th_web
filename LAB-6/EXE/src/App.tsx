import { useCallback, useState } from 'react';
import { LogIn, LogOut, Radio, ShieldAlert, UserPlus } from 'lucide-react';
import { AuthModal, type AuthMode } from './components/AuthModal';
import { PostStream } from './components/PostStream';
import { SEED_POSTS } from './data/seedPosts';
import { useAuthUser } from './hooks/useAuthUser';
import { mergePostDelta, usePusherDelta } from './hooks/usePusherDelta';
import { logoutUser } from './lib/firebase';
import type { PostProps } from './types/feed';

export function App() {
  const { user } = useAuthUser();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AuthMode>('login');
  const [posts, setPosts] = useState<PostProps[]>(SEED_POSTS);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  const handleIncomingDelta = useCallback((incoming: PostProps) => {
    setPosts((current) => mergePostDelta(current, incoming));
  }, []);

  usePusherDelta({
    channelName: 'evidence-feed',
    eventName: 'post-created',
    onDelta: handleIncomingDelta,
  });

  function openAuth(mode: AuthMode) {
    setModalMode(mode);
    setModalOpen(true);
  }

  function handleToggleLike(postId: string) {
    setPosts((current) =>
      current.map((post) => {
        if (post._id !== postId) return post;
        const nextLiked = !post.liked;
        return {
          ...post,
          liked: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      }),
    );
  }

  function handleToggleVerify(postId: string) {
    setPosts((current) =>
      current.map((post) => {
        if (post._id !== postId) return post;
        const nextVerified = !post.verifiedByMe;
        return {
          ...post,
          verifiedByMe: nextVerified,
          verifications: nextVerified
            ? post.verifications + 1
            : Math.max(0, post.verifications - 1),
        };
      }),
    );
  }

  function handleShare(postId: string) {
    setPosts((current) =>
      current.map((post) =>
        post._id === postId ? { ...post, shares: post.shares + 1 } : post,
      ),
    );
    setShareNotice(`Dossier link copied for ${postId}.`);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <ShieldAlert size={24} className="brand__icon" aria-hidden="true" />
            <div>
              <h1 className="brand__title">#JusticeForHimassTanVuu</h1>
              <p className="brand__subtitle">Social Evidence Feed &amp; Match Dossier Hub</p>
            </div>
          </div>

          <nav className="auth-nav" aria-label="Account controls">
            <span className="live-pill">
              <Radio size={14} aria-hidden="true" />
              <span>Delta Sync Ready</span>
            </span>
            {user ? (
              <div className="user-pill">
                <span className="user-pill__name">
                  {user.displayName ?? user.email ?? 'Signed-in Investigator'}
                </span>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    void logoutUser();
                  }}
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <>
                <button type="button" className="btn btn--ghost" onClick={() => openAuth('login')}>
                  <LogIn size={16} aria-hidden="true" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => openAuth('register')}
                >
                  <UserPlus size={16} aria-hidden="true" />
                  <span>Register</span>
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="app-main">
        {shareNotice && (
          <p role="status" aria-live="polite" className="share-toast">
            {shareNotice}
          </p>
        )}

        <PostStream
          posts={posts}
          onToggleLike={handleToggleLike}
          onToggleVerify={handleToggleVerify}
          onShare={handleShare}
        />
      </main>

      <AuthModal
        open={modalOpen}
        mode={modalMode}
        onModeChange={setModalMode}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

export default App;
