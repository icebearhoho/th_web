// Thin fetch client for the reels API. The server owns the counter: the
// client never sends a count, it only asks for one more endorsement.
async function request(url, options) {
  const res = await (options ? fetch(url, options) : fetch(url));
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

// The optional AbortSignal lets the caller cancel the request, for example on unmount.
export function fetchReels(signal) {
  return request('/api/v2/reels', signal ? { signal } : undefined);
}

export function endorseReel(id) {
  return request(`/api/v2/reels/${id}/endorse`, { method: 'PATCH' });
}
