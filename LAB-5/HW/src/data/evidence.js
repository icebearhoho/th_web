export const players = ['Himass', 'TanVuu'];

// Placeholder stage names: replace them with the real tournament stages.
export const stages = ['Stage 1', 'Stage 2', 'Stage 3'];

// 14 clips -> 3 pages at the default page size of 6. Stable ids for React keys.
export const clips = Array.from({ length: 14 }, (_, i) => {
  const player = players[i % 2];
  return {
    _id: `clip-${i + 1}`,
    title: `${player} handcam POV ${String(i + 1).padStart(2, '0')}`,
    player,
    stage: stages[Math.floor(i / 5)],
  };
});

// Read-only lookup used by the WebMCP tool. No player returns every clip.
export function queryClips(player) {
  const term = player?.trim().toLowerCase();
  if (!term) return clips;
  return clips.filter((clip) => clip.title.toLowerCase().includes(term));
}
