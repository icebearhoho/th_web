import { describe, expect, it } from 'vitest';
import { ROOM_IDS, rooms } from './rooms.js';

describe('chat rooms', () => {
  it('has the two rooms of the homework, with readable names', () => {
    expect(rooms).toEqual([
      { id: 'community-appeal-hub', name: 'Community Appeal Hub' },
      { id: 'hen-ho-nhung-khong-yeu', name: 'Hen Ho Nhung Khong Yeu' },
    ]);
  });

  it('exposes the ids for the server to check against', () => {
    expect(ROOM_IDS).toEqual(['community-appeal-hub', 'hen-ho-nhung-khong-yeu']);
  });
});
