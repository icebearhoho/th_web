const players = ['Himass', 'TanVuu'];

// 14 clips -> 3 pages at the default page size of 6. Stable ids for React keys.
export const clips = Array.from({ length: 14 }, (_, i) => ({
  _id: `clip-${i + 1}`,
  title: `${players[i % 2]} handcam POV ${String(i + 1).padStart(2, '0')}`,
}));
