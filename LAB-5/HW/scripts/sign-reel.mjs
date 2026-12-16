// Live check for HW1: signs a reel as the signed-in user, so you can see the
// first call answer 201 (count +1) and the second answer 409 (count unchanged).
//
//   npm run sign                 lists the reels with their ids and counts
//   npm run sign -- <reelId>     signs that reel using the token in $env:TOKEN
//
// The token is read from the environment and is never printed.
const base = process.env.API_URL ?? 'http://localhost:3001';
const [reelId] = process.argv.slice(2);

if (!reelId) {
  const reels = await (await fetch(`${base}/api/v2/reels`)).json();
  for (const reel of reels) console.log(`${reel._id}  ${reel.endorsements}  ${reel.title}`);
} else {
  const token = process.env.TOKEN;
  if (!token) {
    console.error('Set $env:TOKEN to your Firebase ID token first (see the lab notes).');
    process.exit(1);
  }
  const res = await fetch(`${base}/api/v2/reels/${reelId}/signatures`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  console.log(res.status, JSON.stringify(body));
}
