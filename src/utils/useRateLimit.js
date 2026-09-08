import { useState, useEffect, useCallback } from 'react';

const RATE_LIMIT_EVENT = 'ai:ratelimit';

/**
 * Dispatches a global rate limit countdown event.
 * @param {number} seconds
 */
export const triggerRateLimitEvent = (seconds = 15) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(RATE_LIMIT_EVENT, { detail: { seconds } })
    );
  }
};

/**
 * Custom hook that subscribes to rate limit countdown events and manages
 * the per-second countdown timer locally without triggering app-wide re-renders.
 * @returns {number|null} Remaining seconds, or null if no rate limit is active.
 */
export const useRateLimit = () => {
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    const handleRateLimit = (e) => {
      const seconds = Number(e.detail?.seconds) || 15;
      setCountdown(seconds);
    };

    window.addEventListener(RATE_LIMIT_EVENT, handleRateLimit);
    return () => window.removeEventListener(RATE_LIMIT_EVENT, handleRateLimit);
  }, []);

  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  return countdown;
};

export default useRateLimit;
