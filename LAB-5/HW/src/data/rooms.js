// The two chat rooms. The client shows these names and the server accepts only
// these ids, so both sides import this one list.
export const rooms = [
  { id: 'community-appeal-hub', name: 'Community Appeal Hub' },
  { id: 'hen-ho-nhung-khong-yeu', name: 'Hen Ho Nhung Khong Yeu' },
];

export const ROOM_IDS = rooms.map((room) => room.id);
