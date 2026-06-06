import { useState, useEffect } from 'react';
import moment from 'moment';

interface CountdownResult {
  text: string;
  isExpired: boolean;
}

/**
 * Hook to get real-time countdown for option expiration
 * Updates every minute
 */
export function useOptionCountdown(optionEndDate: string | undefined): CountdownResult | null {
  const [countdown, setCountdown] = useState<CountdownResult | null>(null);

  useEffect(() => {
    if (!optionEndDate) {
      setCountdown(null);
      return;
    }

    const updateCountdown = () => {
      const endDate = moment(optionEndDate, 'YYYY-MM-DD').endOf('day');
      const now = moment();
      const diffDays = endDate.diff(now, 'days', true);

      if (diffDays < 0) {
        setCountdown({
          text: 'Expiré',
          isExpired: true,
        });
        return;
      }

      const days = Math.ceil(diffDays);
      if (days === 0) {
        setCountdown({
          text: "Expire aujourd'hui",
          isExpired: false,
        });
      } else {
        setCountdown({
          text: `Expire dans ${days} jour${days > 1 ? 's' : ''}`,
          isExpired: false,
        });
      }
    };

    // Update immediately
    updateCountdown();

    // Update every minute
    const interval = setInterval(updateCountdown, 60000);

    return () => clearInterval(interval);
  }, [optionEndDate]);

  return countdown;
}
