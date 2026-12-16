// Compares when a ban was logged with when the handcam proof shows the event.
export function compareTimeline(entries, toleranceSeconds = 1) {
  const compared = entries.map((entry) => {
    const deltaSeconds = (Date.parse(entry.bannedAt) - Date.parse(entry.proofAt)) / 1000;
    return { ...entry, deltaSeconds, withinTolerance: Math.abs(deltaSeconds) <= toleranceSeconds };
  });
  return { entries: compared, allWithinTolerance: compared.every((entry) => entry.withinTolerance) };
}
