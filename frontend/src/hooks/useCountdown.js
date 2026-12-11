import { useEffect, useState } from 'react';

export function useCountdown(expiresAt, ttlSeconds = 900) {
  const computeRemaining = () => {
    if (!expiresAt) return 0;
    const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  };

  const [secondsLeft, setSecondsLeft] = useState(computeRemaining);

  useEffect(() => {
    setSecondsLeft(computeRemaining());
    if (!expiresAt) return undefined;

    const timer = setInterval(() => {
      const remaining = computeRemaining();
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progressPercent = ttlSeconds > 0 ? Math.min(100, Math.max(0, (secondsLeft / ttlSeconds) * 100)) : 0;

  return {
    secondsLeft,
    formatted,
    isExpired: Boolean(expiresAt) && secondsLeft <= 0,
    progressPercent,
  };
}
