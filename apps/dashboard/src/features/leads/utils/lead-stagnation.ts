import moment from 'moment';

/**
 * Checks if a lead is stagnant (no interaction for more than 15 days)
 * @param lastInteractionDate - ISO date of the last interaction (optional)
 * @returns true if the lead is stagnant, false otherwise
 */
export function isLeadStagnant(lastInteractionDate?: string): boolean {
  if (!lastInteractionDate) {
    // If no date, consider as stagnant to force action
    return true;
  }

  const lastInteraction = moment(lastInteractionDate);
  const now = moment();
  const daysSinceLastInteraction = now.diff(lastInteraction, 'days');

  return daysSinceLastInteraction > 15;
}

/**
 * Calculates the number of days since the last interaction
 * @param lastInteractionDate - ISO date of the last interaction (optional)
 * @returns Number of days since the last interaction, or null if no date
 */
export function getDaysSinceLastInteraction(
  lastInteractionDate?: string
): number | null {
  if (!lastInteractionDate) {
    return null;
  }

  const lastInteraction = moment(lastInteractionDate);
  const now = moment();
  return now.diff(lastInteraction, 'days');
}

