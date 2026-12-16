// Frame-rate status from slide 30: 60 fps +/- 1% is nominal.
export function getBadgeState(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

// Recoil compared with the baseline of a tournament zone, in degrees.
// The zone carries its own baseline, so no game numbers are hard-coded here.
export function calcZoneDelta(verticalRecoilDeg, zone) {
  if (typeof zone?.baselineRecoilDeg !== 'number') return null;
  return Math.round((verticalRecoilDeg - zone.baselineRecoilDeg) * 10) / 10;
}
