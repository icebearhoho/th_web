import { useState } from 'react';
import { INITIAL_PROFILES } from '../data/profiles';

export default function SwipeDeck({ profiles = INITIAL_PROFILES, onPersistSwipe }) {
  const [history, setHistory] = useState([]);
  const [startPos, setStartPos] = useState(null);

  const currentIndex = history.length;
  const currentProfile = profiles[currentIndex] || null;

  // Asymmetric Score Derived State (no separate useState/useEffect)
  const score = history.reduce((acc, action) => {
    if (action.type === 'LIKE') return acc + 10;
    if (action.type === 'SUPERLIKE') return acc + 20;
    return acc - 5;
  }, 0);

  const swipe = (direction) => {
    if (!currentProfile) return;
    const type =
      direction === 'right' ? 'LIKE' : direction === 'up' ? 'SUPERLIKE' : 'PASS';
    const action = { profileId: currentProfile.id, name: currentProfile.name, type };
    setHistory((prev) => [...prev, action]);
    if (onPersistSwipe) {
      onPersistSwipe(action);
    }
  };

  // LIFO Undo Stack
  const undoLastSwipe = () => {
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') swipe('left');
    if (e.key === 'ArrowRight') swipe('right');
    if (e.key === 'ArrowUp') swipe('up');
    if (e.key === 'Backspace') undoLastSwipe();
  };

  const handlePointerDown = (e) => {
    setStartPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e) => {
    if (!startPos) return;
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;
    setStartPos(null);
    if (dx > 50) swipe('right');
    else if (dx < -50) swipe('left');
    else if (dy < -50) swipe('up');
  };

  return (
    <section
      className="deck-shell"
      tabIndex={0}
      aria-label="Interactive Card-Swipe Deck"
      onKeyDown={handleKeyDown}
    >
      <header className="deck-header">
        <h1>Hen Ho Nhung Khong Yeu</h1>
        <dl className="score-board">
          <dt>Derived Score</dt>
          <dd data-testid="derived-score">{score}</dd>
          <dt>Remaining</dt>
          <dd>{Math.max(0, profiles.length - currentIndex)}</dd>
        </dl>
      </header>

      {currentProfile ? (
        <article
          className="swipe-card"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <span className="tag">{currentProfile.tag}</span>
          <h2>
            {currentProfile.name}, {currentProfile.age}
          </h2>
          <p>{currentProfile.bio}</p>
          <p className="hint">
            Drag card or press ArrowLeft (Pass), ArrowRight (Like), ArrowUp (Superlike), Backspace (Undo)
          </p>
        </article>
      ) : (
        <div className="empty-deck" role="status">
          <h2>All profiles reviewed!</h2>
          <p>Press Backspace or Undo to restore the last card.</p>
        </div>
      )}

      <div className="controls">
        <button type="button" onClick={() => swipe('left')} disabled={!currentProfile}>
          Pass (←)
        </button>
        <button type="button" onClick={undoLastSwipe} disabled={history.length === 0}>
          Undo (⌫)
        </button>
        <button type="button" onClick={() => swipe('up')} disabled={!currentProfile}>
          Superlike (↑)
        </button>
        <button type="button" onClick={() => swipe('right')} disabled={!currentProfile}>
          Like (→)
        </button>
      </div>
    </section>
  );
}
