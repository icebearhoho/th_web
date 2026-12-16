import { useEffect, useState } from 'react';
import { postMessageToApi } from '../api/messages.js';
import { useAppDispatch, useAppState } from '../context/AppContext.js';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import '../styles/Chat.css';

export function ChatWorkspace({ roomId = 'lobby' }) {
  const { messages, appealDraft } = useAppState();
  const dispatch = useAppDispatch();
  const user = useAuthUser();
  const [text, setText] = useState('');
  const [sendFailed, setSendFailed] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);
  const [seenDraft, setSeenDraft] = useState(null);

  // A newly staged agent draft fills the composer. Adjusting state during render
  // (not in an effect) avoids an extra render with the old text.
  if (appealDraft !== seenDraft) {
    setSeenDraft(appealDraft);
    if (appealDraft) setText(appealDraft.text);
  }

  // A new room starts empty, so the old room's messages never show in it.
  useEffect(() => {
    dispatch({ type: 'CLEAR_MESSAGES' });
  }, [roomId, dispatch]);

  // One socket per room. The handler goes through a ref inside the hook,
  // so a new message never reconnects it.
  useRealtimeRoom(roomId, (message) => dispatch({ type: 'APPEND_MESSAGE', payload: message }));

  const handleSignIn = () => {
    setSignInFailed(false);
    // Firebase is loaded only on click, so merely showing the tab starts nothing.
    import('../lib/firebase.js')
      .then(({ signInWithGoogle }) => signInWithGoogle())
      .catch(() => setSignInFailed(true));
  };

  // No optimistic append: the message reaches the list through the
  // MongoDB change stream and Pusher, the same path for every sender.
  const handleSubmit = (event) => {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSendFailed(false);
    postMessageToApi(roomId, body)
      .then(() => {
        setText('');
        dispatch({ type: 'CLEAR_APPEAL' });
      })
      .catch(() => setSendFailed(true));
  };

  return (
    <section className="chat" aria-label="Chat workspace">
      <div role="log" aria-live="polite" aria-label="Chat messages" className="chat-log">
        {messages.length === 0 ? (
          <p className="chat-empty">No messages yet.</p>
        ) : (
          <ul>
            {messages.map((message) => (
              <li key={message._id} className="chat-bubble">
                <strong>{message.senderName}</strong> <span>{message.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {user ? (
        <form className="chat-composer" onSubmit={handleSubmit}>
          {appealDraft && (
            <p role="status" className="chat-draft-note">
              Agent draft: review and edit it, then press Send.
            </p>
          )}
          <label htmlFor="chat-message">Message</label>
          <input
            id="chat-message"
            type="text"
            maxLength={1000}
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button type="submit" className="chat-send-btn" disabled={!text.trim()}>
            Send
          </button>
          {sendFailed && (
            <p role="alert" className="chat-error">
              Could not send your message. Try again.
            </p>
          )}
        </form>
      ) : (
        <div className="chat-signin">
          <button type="button" onClick={handleSignIn}>
            Sign in with Google
          </button>
          {signInFailed && (
            <p role="alert" className="chat-error">
              Sign-in failed. Try again.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
