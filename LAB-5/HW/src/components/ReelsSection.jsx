import { useEffect, useState } from 'react';
import { fetchReels } from '../api/reels.js';
import { ReelsFeed } from './ReelsFeed.jsx';

// Loads the reels once on mount. `ignore` drops a response that arrives after unmount.
export function ReelsSection() {
  const [result, setResult] = useState({ status: 'loading', reels: [] });

  useEffect(() => {
    let ignore = false;
    fetchReels()
      .then((reels) => {
        if (!ignore) setResult({ status: 'ready', reels });
      })
      .catch(() => {
        if (!ignore) setResult({ status: 'error', reels: [] });
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (result.status === 'loading') return <p role="status">Loading reels…</p>;
  if (result.status === 'error') return <p role="alert">Could not load reels. Is the API running?</p>;
  if (result.reels.length === 0) return <p>No reels yet.</p>;
  return <ReelsFeed reels={result.reels} />;
}
