// Pure: the same clips and filters always give the same list, and the input is untouched.
// 'all' lets everything through for that filter.
export function filterClips(clips, { player, stage }) {
  return clips.filter(
    (clip) =>
      (player === 'all' || clip.player === player) && (stage === 'all' || clip.stage === stage)
  );
}
