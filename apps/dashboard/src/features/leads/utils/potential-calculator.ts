import type { KanbanColumn, KanbanColumnType } from '../schemas/kanban';

/**
 * Calculates the average budget from a budget range
 * If only min or max is provided, returns that value
 * If both are provided, returns the average
 */
function getBudgetAverage(budgetMin?: number | null, budgetMax?: number | null): number {
  if (budgetMin != null && budgetMax != null) {
    return (budgetMin + budgetMax) / 2;
  }

  if (budgetMin != null) {
    return budgetMin;
  }

  if (budgetMax != null) {
    return budgetMax;
  }

  return 0;
}

/**
 * Calculates the potential for a column based on its type
 * - Cold columns (new-leads, qualified): Sum of estimated budgets (average of min/max)
 * - Hot columns (option, reserved): Sum of linked unit prices
 * Returns a number or null if no leads or total is 0
 */
export function calculateColumnPotential(
  column: KanbanColumn,
  columnId: KanbanColumnType
): number | null {
  if (column.leads.length === 0) {
    return null;
  }

  // Cold columns: use budget (average of min/max range) * number of units
  const coldColumns: KanbanColumnType[] = ['new-leads', 'qualified'];
  if (coldColumns.includes(columnId)) {
    const total = column.leads.reduce((sum, lead) => {
      const budgetAverage = getBudgetAverage(lead.budgetMin, lead.budgetMax);
      const units = lead.unitsCount || 1;
      return sum + budgetAverage * units;
    }, 0);
    return total > 0 ? total : null;
  }

  // Hot columns: use price (linked unit price) * number of units
  const hotColumns: KanbanColumnType[] = ['option', 'reserved'];
  if (hotColumns.includes(columnId)) {
    const total = column.leads.reduce((sum, lead) => {
      const units = lead.unitsCount || 1;
      const amount = lead.offerAmount ?? getBudgetAverage(lead.budgetMin, lead.budgetMax);
      return sum + amount * units;
    }, 0);
    return total > 0 ? total : null;
  }

  // Other columns (visit-scheduled, notary): use value if available, otherwise price, otherwise budget average
  // Multiply by number of units
  const total = column.leads.reduce((sum, lead) => {
    const amount =
      lead.offerAmount ??
      getBudgetAverage(lead.budgetMin, lead.budgetMax);
    const units = lead.unitsCount || 1;
    return sum + amount * units;
  }, 0);
  return total > 0 ? total : null;
}

