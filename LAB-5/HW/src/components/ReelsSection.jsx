import { useEffect, useState } from 'react';
import { fetchReels } from '../api/reels.js';
import { ReelsFeed } from './ReelsFeed.jsx';

// Loads the reels once on mount. Unmounting aborts the request, and an aborted
// request is never reported as an error.
export function ReelsSection() {
  const [result, setResult] = useState({ status: 'loading', reels: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal)
      .then((reels) => {
        if (!controller.signal.aborted) setResult({ status: 'ready', reels });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ status: 'error', reels: [] });
      });
    return () => controller.abort();
  }, []);

  if (result.status === 'loading') return <p role="status">Loading reels…</p>;
  if (result.status === 'error') return <p role="alert">Could not load reels. Is the API running?</p>;
  if (result.reels.length === 0) return <p>No reels yet.</p>;
  return <ReelsFeed reels={result.reels} />;
}
