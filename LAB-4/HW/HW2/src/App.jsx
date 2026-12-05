import SwipeDeck from './components/SwipeDeck';

export default function App() {
  const handlePersistSwipe = async (action) => {
    try {
      await fetch('http://localhost:3001/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: action.profileId, type: action.type }),
      });
    } catch {
      // Offline / no local MongoDB fallback: UI state remains responsive
    }
  };

  return (
    <main className="app-main">
      <SwipeDeck onPersistSwipe={handlePersistSwipe} />
    </main>
  );
}
