import { describe, expect, it } from 'vitest';
import { sanitizeText } from './sanitize.js';

describe('sanitizeText (untrusted chat and agent text)', () => {
  it('keeps normal text, including Vietnamese, unchanged', () => {
    expect(sanitizeText('Nhiệm xác nhận đoạn handcam')).toBe('Nhiệm xác nhận đoạn handcam');
  });

  it('trims the ends and collapses runs of whitespace into single spaces', () => {
    expect(sanitizeText('  one \n\n  two\t three  ')).toBe('one two three');
  });

  it('removes control characters', () => {
    expect(sanitizeText('a\u0000b\u0007c\u001bd')).toBe('abcd');
  });

  it('removes invisible and direction-changing characters used to hide instructions', () => {
    expect(sanitizeText('safe​text‮hidden⁦end')).toBe('safetexthiddenend');
  });

  it('cuts the text to the maximum length', () => {
    expect(sanitizeText('x'.repeat(50), 10)).toBe('x'.repeat(10));
  });

  it('defaults to 1000 characters, the same limit as a chat message', () => {
    expect(sanitizeText('x'.repeat(1500))).toHaveLength(1000);
  });

  it('returns an empty string for anything that is not a string', () => {
    expect(sanitizeText(undefined)).toBe('');
    expect(sanitizeText(42)).toBe('');
    expect(sanitizeText({ text: 'hi' })).toBe('');
  });
});
