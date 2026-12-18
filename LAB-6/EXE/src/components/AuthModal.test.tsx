import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthModal } from './AuthModal';

const loginMock = vi.fn();
const registerMock = vi.fn();

vi.mock('../lib/firebase', () => ({
  loginWithEmail: (...args: unknown[]) => loginMock(...args),
  registerWithEmail: (...args: unknown[]) => registerMock(...args),
}));

describe('AuthModal (native <dialog>, useId labels, native onSubmit — Ex 0.1.2)', () => {
  it('renders a native <dialog> with useId-associated labels and inputs in login mode', () => {
    const onClose = vi.fn();
    render(<AuthModal open mode="login" onClose={onClose} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog.tagName).toBe('DIALOG');

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    expect(emailInput).toHaveAttribute('id');
    expect(passwordInput).toHaveAttribute('id');
    expect(emailInput.id).not.toBe(passwordInput.id);
    expect(screen.queryByLabelText(/username/i)).not.toBeInTheDocument();
  });

  it('validates login form via Zod on native form submit and blocks invalid payloads', async () => {
    const user = userEvent.setup();
    render(<AuthModal open mode="login" onClose={vi.fn()} />);

    await user.type(screen.getByLabelText(/email/i), 'bad-email');
    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(loginMock).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
  });

  it('submits valid login credentials via native onSubmit and closes on success', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    loginMock.mockResolvedValueOnce({ user: { uid: 'u-1' } });

    render(<AuthModal open mode="login" onClose={onClose} />);

    await user.type(screen.getByLabelText(/email/i), 'himass@uit.edu.vn');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'himass@uit.edu.vn',
        password: 'password123',
      });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('switches to register mode, validates username via Zod, and calls registerWithEmail', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    registerMock.mockResolvedValueOnce({ user: { uid: 'u-2' } });

    render(<AuthModal open mode="register" onClose={onClose} />);

    await user.type(screen.getByLabelText(/username/i), 'TanVuu_01');
    await user.type(screen.getByLabelText(/email/i), 'tanvuu@uit.edu.vn');
    await user.type(screen.getByLabelText(/password/i), 'secret123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        username: 'TanVuu_01',
        email: 'tanvuu@uit.edu.vn',
        password: 'secret123',
      });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('source eliminates obsolete <center> tags, uses useId() and native <form onSubmit>', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/components/AuthModal.tsx'), 'utf8');
    expect(source).not.toMatch(/<center\b/i);
    expect(source).toMatch(/useId\(/);
    expect(source).toMatch(/<dialog\b/);
    expect(source).toMatch(/<form[^>]*onSubmit=/);
    expect(source).toMatch(/htmlFor=/);
  });
});
