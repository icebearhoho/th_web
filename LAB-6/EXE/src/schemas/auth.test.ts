import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth';

describe('auth Zod schemas (strict TS + runtime validation — Ex 0.1)', () => {
  it('accepts valid login credentials and trims surrounding whitespace on email', () => {
    const parsed = loginSchema.safeParse({
      email: '  himass@uit.edu.vn  ',
      password: 'password123',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        email: 'himass@uit.edu.vn',
        password: 'password123',
      });
    }
  });

  it('rejects malformed email or password shorter than 6 characters on login', () => {
    const badEmail = loginSchema.safeParse({ email: 'not-an-email', password: 'password123' });
    const badPassword = loginSchema.safeParse({ email: 'himass@uit.edu.vn', password: '123' });

    expect(badEmail.success).toBe(false);
    expect(badPassword.success).toBe(false);
  });

  it('accepts valid registration payload with username, email and password', () => {
    const parsed = registerSchema.safeParse({
      username: '  TanVuu_01  ',
      email: 'tanvuu@uit.edu.vn',
      password: 'strongpassword',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        username: 'TanVuu_01',
        email: 'tanvuu@uit.edu.vn',
        password: 'strongpassword',
      });
    }
  });

  it('rejects registration with short or invalid username', () => {
    const shortName = registerSchema.safeParse({
      username: 'ab',
      email: 'tanvuu@uit.edu.vn',
      password: 'strongpassword',
    });
    const blankName = registerSchema.safeParse({
      username: '   ',
      email: 'tanvuu@uit.edu.vn',
      password: 'strongpassword',
    });

    expect(shortName.success).toBe(false);
    expect(blankName.success).toBe(false);
  });
});
