// Thin fetch client for the reels API. The server owns the counter: the
// client never sends a count, it only asks for one more endorsement.
async function request(url, options) {
  const res = await (options ? fetch(url, options) : fetch(url));
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export function fetchReels() {
  return request('/api/v2/reels');
}

export function endorseReel(id) {
  return request(`/api/v2/reels/${id}/endorse`, { method: 'PATCH' });
}
