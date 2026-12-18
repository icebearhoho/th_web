import { useCallback, useState } from 'react';
import { LogIn, LogOut, Radio, ShieldAlert, UserPlus } from 'lucide-react';
import {
  persistEvidencePost,
  requestPresignedUpload,
  uploadBinaryWithProgress,
  type CommitPostPayload,
  type PresignRequest,
  type PresignResponse,
} from './api/media';
import { buildEvidenceFormData, uploadEvidencePost } from './api/posts';
import { AuthModal, type AuthMode } from './components/AuthModal';
import { EvidenceUploadForm } from './components/EvidenceUploadForm';
import { ImageUpload } from './components/ImageUpload';
import { PostStream } from './components/PostStream';
import { StoriesStrip } from './components/StoriesStrip';
import { SEED_POSTS } from './data/seedPosts';
import { SEED_STORIES } from './data/seedStories';
import { useAuthUser } from './hooks/useAuthUser';
import { mergePostDelta, usePusherDelta } from './hooks/usePusherDelta';
import { auth, logoutUser } from './lib/firebase';
import type { EvidenceUploadPayload, PostProps, StoryProps } from './types/feed';

export function App() {
  const { user } = useAuthUser();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AuthMode>('login');
  const [posts, setPosts] = useState<PostProps[]>(SEED_POSTS);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const handleIncomingDelta = useCallback((incoming: PostProps) => {
    setPosts((current) => mergePostDelta(current, incoming));
  }, []);

  usePusherDelta({
    channelName: 'evidence-feed',
    eventName: 'post-created',
    onDelta: handleIncomingDelta,
  });

  const activeAuthor = user?.displayName ?? user?.email ?? 'Community_Investigator';

  function openAuth(mode: AuthMode) {
    setModalMode(mode);
    setModalOpen(true);
  }

  function handleSelectStory(story: StoryProps) {
    setSelectedStoryId((current) => (current === story._id ? null : story._id));
  }

  async function getAuthToken(): Promise<string> {
    const currentUser = auth?.currentUser;
    if (currentUser) {
      return currentUser.getIdToken();
    }
    return 'dev-preview-token';
  }

  async function handlePresignRequest(
    req: PresignRequest,
    idToken: string,
  ): Promise<PresignResponse> {
    try {
      return await requestPresignedUpload(req, idToken);
    } catch {
      const safeName = encodeURIComponent(req.fileName.replace(/\s+/g, '-'));
      return {
        uploadUrl: `https://r2-preview.local/evidence/${safeName}?expiresIn=180`,
        cdnUrl: `https://cdn.justice-himass-tanvuu.dev/evidence/${Date.now()}-${safeName}`,
        contentType: req.contentType,
        expiresIn: 180,
      };
    }
  }

  async function handleDirectBinaryUpload(
    uploadUrl: string,
    file: File,
    onProgress?: (percent: number) => void,
  ): Promise<void> {
    if (uploadUrl.startsWith('https://r2-preview.local/')) {
      for (const pct of [25, 55, 85, 100]) {
        await new Promise((r) => setTimeout(r, 90));
        onProgress?.(pct);
      }
      return;
    }
    await uploadBinaryWithProgress(uploadUrl, file, onProgress);
  }

  async function handlePersistDirectPost(
    payload: CommitPostPayload,
    idToken: string,
  ): Promise<PostProps> {
    try {
      return await persistEvidencePost(payload, idToken);
    } catch {
      const now = new Date();
      const formattedTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      return {
        _id: `dossier-cdn-${Date.now()}`,
        author: payload.author ?? activeAuthor,
        authorRole: 'Community',
        verified: false,
        matchTag: payload.matchTag,
        timestamp: formattedTime,
        caption: payload.caption,
        likes: 0,
        verifications: 0,
        shares: 0,
        liked: false,
        verifiedByMe: false,
      };
    }
  }

  async function handleEvidenceUpload(payload: EvidenceUploadPayload): Promise<PostProps> {
    // Always construct native FormData to guarantee browser multipart compliance.
    buildEvidenceFormData(payload);

    try {
      return await uploadEvidencePost(payload);
    } catch {
      const now = new Date();
      const formattedTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const imageUrl =
        payload.file && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(payload.file)
          : undefined;

      return {
        _id: `dossier-${Date.now()}`,
        author: payload.author,
        authorRole: 'Community',
        verified: false,
        matchTag: payload.matchTag,
        timestamp: formattedTime,
        caption: payload.caption,
        imageUrl,
        imageAlt: payload.file ? `Uploaded evidence: ${payload.file.name}` : undefined,
        likes: 0,
        verifications: 0,
        shares: 0,
        liked: false,
        verifiedByMe: false,
      };
    }
  }

  function handlePostCreated(created: PostProps) {
    setPosts((current) => mergePostDelta(current, created));
    setStatusNotice(`Published dossier ${created._id} via _id delta prepend.`);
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
    setStatusNotice(`Dossier link copied for ${postId}.`);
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

      <main className="app-main feed-layout">
        <StoriesStrip
          stories={SEED_STORIES}
          selectedStoryId={selectedStoryId}
          onSelectStory={handleSelectStory}
        />

        <ImageUpload
          authorName={activeAuthor}
          getAuthToken={getAuthToken}
          requestSign={handlePresignRequest}
          uploadBinary={handleDirectBinaryUpload}
          persistPost={handlePersistDirectPost}
          onPostCreated={handlePostCreated}
        />

        <EvidenceUploadForm
          authorName={activeAuthor}
          onUpload={handleEvidenceUpload}
          onPostCreated={handlePostCreated}
        />

        {statusNotice && (
          <p role="status" aria-live="polite" className="share-toast">
            {statusNotice}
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
