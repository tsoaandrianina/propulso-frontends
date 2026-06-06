import type { KanbanColumn } from '../schemas/kanban';

/**
 * Calculates the "Signé" (signed) value for reserved column
 * Sum of all lead values in the reserved column
 */
export function calculateColumnSigned(column: KanbanColumn): number | null {
  if (column.id !== 'reserved') {
    return null;
  }

  if (column.leads.length === 0) {
    return null;
  }

  const total = column.leads.reduce((sum, lead) => {
    return sum + (lead.offerAmount ?? 0);
  }, 0);

  return total > 0 ? total : null;
}

/**
 * Calculates the "Valeur" (value) for notary column
 * Sum of all lead values in the notary column
 */
export function calculateColumnValue(column: KanbanColumn): number | null {
  if (column.id !== 'notary') {
    return null;
  }

  if (column.leads.length === 0) {
    return null;
  }

  const total = column.leads.reduce((sum, lead) => {
    return sum + (lead.offerAmount ?? 0);
  }, 0);

  return total > 0 ? total : null;
}




