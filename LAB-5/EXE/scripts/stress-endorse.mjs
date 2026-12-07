// Stress test for slide 12: fire N endorsements at the same reel at the same
// instant and prove the atomic $inc loses none of them.
// Usage: npm run stress -- <reelId> [count]      (API must be running)
const [id, countArg] = process.argv.slice(2);
const count = Number(countArg ?? 50);
const base = process.env.API_BASE ?? 'http://localhost:3001';

if (!id || !Number.isInteger(count) || count < 1) {
  console.error('Usage: npm run stress -- <reelId> [count]');
  process.exit(1);
}

async function findReel() {
  const res = await fetch(`${base}/api/v2/reels`);
  if (!res.ok) throw new Error(`GET /api/v2/reels failed: ${res.status}`);
  return (await res.json()).find((reel) => reel._id === id);
}

const before = await findReel();
if (!before) {
  console.error(`Reel ${id} not found`);
  process.exit(1);
}

// No awaiting between requests: all PATCHes are in flight together.
const responses = await Promise.all(
  Array.from({ length: count }, () =>
    fetch(`${base}/api/v2/reels/${id}/endorse`, { method: 'PATCH' }).then((res) => res.json())
  )
);

const after = await findReel();
const returned = responses.map((reel) => reel.endorsements).sort((a, b) => a - b);
const expected = Array.from({ length: count }, (_, i) => before.endorsements + i + 1);

const checks = [
  ['count increased by exactly N', after.endorsements - before.endorsements === count],
  ['every response carried a unique count', new Set(returned).size === count],
  ['counts are exactly before+1 .. before+N', returned.every((value, i) => value === expected[i])],
];

console.log(`Reel:            ${id}`);
console.log(`Simultaneous PATCHes: ${count}`);
console.log(`Endorsements before:  ${before.endorsements}`);
console.log(`Endorsements after:   ${after.endorsements}`);
for (const [label, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`);

const passed = checks.every(([, ok]) => ok);
console.log(passed ? '\nATOMIC: no click was lost.' : '\nRACE DETECTED: clicks were lost.');
process.exit(passed ? 0 : 1);
