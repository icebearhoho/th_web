import { useEffect, useState } from 'react';

export function useAppealSlaTimer(deadlineTimestamp) {
  const getRemainingSeconds = () =>
    Math.max(0, Math.floor((deadlineTimestamp - Date.now()) / 1000));

  const [remainingSeconds, setRemainingSeconds] = useState(getRemainingSeconds);

  useEffect(() => {
    const resyncTimer = () => {
      setRemainingSeconds(getRemainingSeconds());
    };

    const intervalId = setInterval(resyncTimer, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resyncTimer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [deadlineTimestamp]);

  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const seconds = String(remainingSeconds % 60).padStart(2, '0');

  return { remainingSeconds, formatted: `${minutes}:${seconds}` };
}
