// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { Message } from './Message.js';

const valid = {
  roomId: 'community-appeal-hub',
  senderUid: 'uid-123',
  senderName: 'Nhiem',
  text: '  Verified handcam footage  ',
};

describe('Message schema (slide 14)', () => {
  it('accepts a valid message and defaults the role to user', () => {
    const message = new Message(valid);
    expect(message.validateSync()).toBeUndefined();
    expect(message.role).toBe('user');
  });

  it('requires roomId, senderUid, senderName and text', () => {
    const error = new Message({}).validateSync();
    expect(Object.keys(error.errors).sort()).toEqual([
      'roomId',
      'senderName',
      'senderUid',
      'text',
    ]);
  });

  it('structures every field as a String (no unvalidated Mixed fields)', () => {
    for (const field of ['roomId', 'senderUid', 'senderName', 'role', 'text']) {
      expect(Message.schema.path(field).instance).toBe('String');
    }
  });

  it('only allows the roles user and admin', () => {
    expect(new Message({ ...valid, role: 'admin' }).validateSync()).toBeUndefined();
    const error = new Message({ ...valid, role: 'root' }).validateSync();
    expect(error.errors.role).toBeDefined();
  });

  it('trims the text and rejects blank or over-long text', () => {
    expect(new Message(valid).text).toBe('Verified handcam footage');
    expect(new Message({ ...valid, text: '   ' }).validateSync().errors.text).toBeDefined();
    expect(
      new Message({ ...valid, text: 'x'.repeat(1001) }).validateSync().errors.text
    ).toBeDefined();
  });

  it('adds createdAt and updatedAt through timestamps: true', () => {
    expect(Message.schema.options.timestamps).toBe(true);
  });

  it('indexes messages by room and creation time', () => {
    expect(Message.schema.indexes()).toContainEqual([{ roomId: 1, createdAt: 1 }, expect.anything()]);
  });
});
