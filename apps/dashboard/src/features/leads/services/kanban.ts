import type { KanbanColumn, LeadSource } from '../schemas/kanban';

export interface KanbanFilters {
  urgentOnly: boolean;
  source: LeadSource | null;
  myLeadsOnly: boolean;
  searchQuery: string;
}

/**
 * Applies filters to kanban columns
 */
export function applyFilters(columns: KanbanColumn[], filters: KanbanFilters): KanbanColumn[] {
  return columns.map((column) => {
    let filteredLeads = column.leads;

    // Filter by search query
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const searchLower = filters.searchQuery.toLowerCase().trim();
      filteredLeads = filteredLeads.filter((lead) => {
        // Search in status
        if (lead.status && lead.status.toLowerCase().includes(searchLower)) {
          return true;
        }
        // Search in buyer type
        if (lead.buyerType && lead.buyerType.toLowerCase().includes(searchLower)) {
          return true;
        }
        // Search in pipeline stage
        if (lead.pipelineStage && lead.pipelineStage.toLowerCase().includes(searchLower)) {
          return true;
        }
        // Search in typologies
        if (
          lead.typologies &&
          lead.typologies.join(' ').toLowerCase().includes(searchLower)
        ) {
          return true;
        }
        return false;
      });
    }

    // Urgent/source/my leads filters are handled by backend.

    return {
      ...column,
      leads: filteredLeads,
      count: filteredLeads.length,
    };
  });
}

