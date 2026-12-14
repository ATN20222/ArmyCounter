import { useEffect, useState } from 'react';
import { getLocalDateString, msUntilNextLocalMidnight } from '../utils/dateUtils';

/**
 * Provides a reactive `now` Date that updates automatically at local midnight
 * and whenever the tab/app becomes visible again, ensuring countdowns never go stale.
 */
export function useCountdownClock(): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let timeoutId: number | undefined;

    const scheduleMidnightRefresh = () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      const delay = msUntilNextLocalMidnight(new Date());
      timeoutId = window.setTimeout(() => {
        setNow(new Date());
        scheduleMidnightRefresh();
      }, delay);
    };

    const syncIfDateChanged = () => {
      const current = new Date();
      setNow((prev) => {
        if (getLocalDateString(prev) !== getLocalDateString(current)) {
          return current;
        }
        return prev;
      });
      scheduleMidnightRefresh();
    };

    scheduleMidnightRefresh();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncIfDateChanged();
      }
    };

    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncIfDateChanged);

    return () => {
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncIfDateChanged);
    };
  }, []);

  return now;
}
