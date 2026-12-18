import { useState } from 'react';
import { LogIn, LogOut, ShieldAlert, UserPlus } from 'lucide-react';
import { AuthModal, type AuthMode } from './components/AuthModal';
import { useAuthUser } from './hooks/useAuthUser';
import { logoutUser } from './lib/firebase';

export function App() {
  const { user } = useAuthUser();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AuthMode>('login');

  function openAuth(mode: AuthMode) {
    setModalMode(mode);
    setModalOpen(true);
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
        <section className="status-card" aria-labelledby="ex01-heading">
          <span className="status-badge">Exercise 0.1 Ready</span>
          <h2 id="ex01-heading" className="status-card__title">
            React 19 createRoot, Strict TypeScript &amp; Auth Hygiene Active
          </h2>
          <p className="status-card__copy">
            Use the <strong>Sign In</strong> or <strong>Register</strong> buttons above to inspect
            the native <code>&lt;dialog&gt;</code> modal, <code>useId()</code> linked labels, Zod
            runtime validation, and single-subscription modular Firebase auth hook.
          </p>
          <ul className="checklist">
            <li>Mounted via <code>createRoot</code> from <code>react-dom/client</code></li>
            <li><code>useAuthUser</code> subscribes once on mount (<code>[]</code>)</li>
            <li>Zod runtime validation on native <code>&lt;form onSubmit&gt;</code></li>
            <li>Firebase v10+ modular SDK with <code>VITE_*</code> secret isolation</li>
          </ul>
        </section>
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
