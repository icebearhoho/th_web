// POSTs a chat message as the signed-in Firebase user. Only the text is sent:
// the server reads uid and name from the verified token, never from the body.
export async function postMessageToApi(roomId, text) {
  // Loaded on demand so importing this module never initializes Firebase by itself.
  const { auth } = await import('../lib/firebase.js');

  const user = auth.currentUser;
  if (!user) throw new Error('Sign in required');
  const token = await user.getIdToken();

  const res = await fetch(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}
