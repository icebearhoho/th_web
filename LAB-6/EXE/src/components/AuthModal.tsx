import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { loginWithEmail, registerWithEmail } from '../lib/firebase';
import { loginSchema, registerSchema } from '../schemas/auth';

export type AuthMode = 'login' | 'register';

export interface AuthModalProps {
  open: boolean;
  mode: AuthMode;
  onClose: () => void;
  onModeChange?: (mode: AuthMode) => void;
}

export function AuthModal({ open, mode, onClose, onModeChange }: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [uncontrolledMode, setUncontrolledMode] = useState<AuthMode>(mode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeMode: AuthMode = onModeChange ? mode : uncontrolledMode;

  const titleId = useId();
  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    setError(null);
    onClose();
  }

  function switchMode(nextMode: AuthMode) {
    setError(null);
    if (onModeChange) {
      onModeChange(nextMode);
    } else {
      setUncontrolledMode(nextMode);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (activeMode === 'register') {
      const parsed = registerSchema.safeParse({ username, email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Invalid registration details.');
        return;
      }

      setSubmitting(true);
      try {
        await registerWithEmail(parsed.data);
        setUsername('');
        setEmail('');
        setPassword('');
        handleClose();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Unable to create account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid login credentials.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail(parsed.data);
      setEmail('');
      setPassword('');
      handleClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
    >
      <div className="auth-dialog__header">
        <div className="auth-dialog__brand">
          <ShieldCheck size={20} aria-hidden="true" />
          <h2 id={titleId} className="auth-dialog__title">
            {activeMode === 'login' ? 'Sign In to Evidence Feed' : 'Create Investigator Account'}
          </h2>
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label="Close authentication modal"
          onClick={handleClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="auth-dialog__tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'login'}
          className={`tab-btn ${activeMode === 'login' ? 'tab-btn--active' : ''}`}
          onClick={() => switchMode('login')}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'register'}
          className={`tab-btn ${activeMode === 'register' ? 'tab-btn--active' : ''}`}
          onClick={() => switchMode('register')}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {activeMode === 'register' && (
          <div className="form-field">
            <label htmlFor={usernameId} className="form-label">
              Username
            </label>
            <input
              id={usernameId}
              name="username"
              type="text"
              autoComplete="username"
              placeholder="e.g. Himass_Reviewer"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              aria-invalid={error !== null}
              aria-describedby={error ? errorId : undefined}
              className="form-input"
              required
            />
          </div>
        )}

        <div className="form-field">
          <label htmlFor={emailId} className="form-label">
            Email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            placeholder="investigator@uit.edu.vn"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby={error ? errorId : undefined}
            className="form-input"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={passwordId} className="form-label">
            Password
          </label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete={activeMode === 'login' ? 'current-password' : 'new-password'}
            placeholder="At least 6 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby={error ? errorId : undefined}
            className="form-input"
            required
          />
        </div>

        {error && (
          <p id={errorId} role="alert" className="form-error">
            {error}
          </p>
        )}

        <div className="auth-form__actions">
          <button type="button" className="btn btn--ghost" onClick={handleClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting
              ? 'Processing...'
              : activeMode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
