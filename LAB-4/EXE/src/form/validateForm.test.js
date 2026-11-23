import { describe, expect, it } from 'vitest';
import { validateForm } from './validateForm.js';

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  subject: 'Analytical engine',
};

describe('validateForm', () => {
  it('returns no errors for valid values', () => {
    expect(validateForm(valid)).toEqual({});
  });

  it('requires every field', () => {
    expect(validateForm({ name: '', email: '', subject: '' })).toEqual({
      name: 'Name is required',
      email: 'Email is required',
      subject: 'Subject is required',
    });
  });

  it('treats whitespace-only values as empty', () => {
    expect(validateForm({ ...valid, name: '   ' }).name).toBe('Name is required');
  });

  it('rejects a malformed email', () => {
    expect(validateForm({ ...valid, email: 'nope' }).email).toBe('Enter a valid email address');
  });

  it('rejects a subject shorter than 5 characters', () => {
    expect(validateForm({ ...valid, subject: 'Hi' }).subject).toBe(
      'Subject must be at least 5 characters'
    );
  });

  it('does not mutate its input', () => {
    expect(() => validateForm(Object.freeze({ ...valid }))).not.toThrow();
  });
});