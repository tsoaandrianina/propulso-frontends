import moment from 'moment';
import type { LeadResponse } from '../schemas';

/**
 * Checks if a lead is "hot" when a planned activity is within 7 days.
 */
export function isLeadHot(lead: LeadResponse): boolean {
  if (!lead.nextPlannedActivity?.scheduledDate) {
    return false;
  }

  const scheduledDate = moment(lead.nextPlannedActivity.scheduledDate);
  const now = moment();
  const endOfWeek = moment().add(7, 'days').endOf('day');

  return (
    scheduledDate.isSameOrAfter(now, 'day') &&
    scheduledDate.isSameOrBefore(endOfWeek, 'day')
  );
}

