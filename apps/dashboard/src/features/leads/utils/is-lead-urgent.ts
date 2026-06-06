import moment from 'moment';
import type { LeadResponse } from '../schemas';

/**
 * Determines if a lead has an urgent task
 * A task is urgent if it's due within 24 hours or overdue
 */
export function isLeadUrgent(lead: LeadResponse): boolean {
  const now = moment();

  if (lead.nextPlannedActivity?.scheduledDate) {
    const scheduledDate = moment(lead.nextPlannedActivity.scheduledDate);
    const diffInHours = scheduledDate.diff(now, 'hours', true);
    if (diffInHours < 24) {
      return true;
    }
  }

  if (lead.currentOffer?.expiredAt) {
    const optionDate = moment(lead.currentOffer.expiredAt, 'YYYY-MM-DD').endOf('day');
    const diffInDays = optionDate.diff(now, 'days', true);
    if (diffInDays < 1 && diffInDays > 0) {
      return true;
    }
  }

  return false;
}

