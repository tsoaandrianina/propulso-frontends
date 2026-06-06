import moment from 'moment';

/**
 * Formats a date to a relative French string
 * - Future dates: "demain", "cette semaine", "semaine prochaine", etc.
 * - Past dates: "il y a 3 jours", "il y a une semaine", etc.
 */
export function formatRelativeDate(dateString: string | undefined): string {
  if (!dateString) return '';

  const date = moment(dateString);
  
  // Check if the date is valid
  if (!date.isValid()) {
    return '';
  }
  
  const now = moment();
  const diffInDays = date.diff(now, 'days', true);
  const diffInWeeks = date.diff(now, 'weeks', true);
  const diffInMonths = date.diff(now, 'months', true);
  
  // Check if any diff is NaN
  if (isNaN(diffInDays) || isNaN(diffInWeeks) || isNaN(diffInMonths)) {
    return '';
  }

  // Past dates
  if (diffInDays < 0) {
    const absDays = Math.abs(Math.floor(diffInDays));
    const absWeeks = Math.abs(Math.floor(diffInWeeks));
    const absMonths = Math.abs(Math.floor(diffInMonths));

    if (absDays === 0) {
      return "aujourd'hui";
    } else if (absDays === 1) {
      return 'il y a 1 jour';
    } else if (absDays < 7) {
      return `il y a ${absDays} jours`;
    } else if (absWeeks === 1) {
      return 'il y a une semaine';
    } else if (absWeeks < 4) {
      return `il y a ${absWeeks} semaines`;
    } else if (absMonths === 1) {
      return 'il y a un mois';
    } else {
      return `il y a ${absMonths} mois`;
    }
  }

  // Future dates
  if (diffInDays === 0) {
    return "aujourd'hui";
  } else if (diffInDays === 1) {
    return 'demain';
  } else if (diffInDays < 7) {
    // Check if it's in the current week
    const startOfWeek = now.clone().startOf('week');
    const endOfWeek = now.clone().endOf('week');
    if (date.isSameOrAfter(startOfWeek) && date.isSameOrBefore(endOfWeek)) {
      return 'cette semaine';
    }
    return `dans ${Math.floor(diffInDays)} jours`;
  } else if (diffInWeeks < 2) {
    return 'semaine prochaine';
  } else if (diffInWeeks < 4) {
    return `dans ${Math.floor(diffInWeeks)} semaines`;
  } else if (diffInMonths < 2) {
    return 'dans un mois';
  } else {
    return `dans ${Math.floor(diffInMonths)} mois`;
  }
}

