import { create } from 'zustand';
import type { KanbanColumn, KanbanColumnType } from '../schemas/kanban';
import { kanbanColumns } from '../constants/kanban-columns';
import { type KanbanFilters } from '../services/kanban';
import type { LeadResponse } from '../schemas';

interface KanbanStore {
  columns: KanbanColumn[];
  filters: KanbanFilters;
  draggedLead: LeadResponse | null;
  draggedFromColumn: KanbanColumnType | null;
  isCreateLeadDrawerOpen: boolean;
  createLeadPipelineStage: string | null;
  isLeadSidebarOpen: boolean;
  selectedLead: LeadResponse | null;
  
  // Actions
  setColumns: (columns: KanbanColumn[]) => void;
  setFilters: (filters: Partial<KanbanFilters>) => void;
  moveLead: (leadId: string, fromColumnId: KanbanColumnType, toColumnId: KanbanColumnType) => void;
  moveLeadWithData: (
    leadId: string,
    fromColumnId: KanbanColumnType,
    toColumnId: KanbanColumnType,
    destinationIndex?: number,
  ) => void;
  reorderLeadInColumn: (leadId: string, columnId: KanbanColumnType, newIndex: number) => void;
  setDraggedLead: (lead: LeadResponse | null, fromColumnId: KanbanColumnType | null) => void;
  updateColumnCount: (columnId: KanbanColumnType) => void;
  setCreateLeadDrawerOpen: (open: boolean) => void;
  setCreateLeadPipelineStage: (stage: string | null) => void;
  setLeadSidebarOpen: (open: boolean) => void;
  setSelectedLead: (lead: LeadResponse | null) => void;
  openLeadSidebar: (lead: LeadResponse) => void;
}

export const useKanbanStore = create<KanbanStore>((set, get) => ({
  columns: kanbanColumns,
  filters: {
    urgentOnly: false,
    source: null,
    myLeadsOnly: false,
    searchQuery: '',
  },
  draggedLead: null,
  draggedFromColumn: null,
  isCreateLeadDrawerOpen: false,
  createLeadPipelineStage: null,
  isLeadSidebarOpen: false,
  selectedLead: null,

  setColumns: (columns) => {
    set({ columns });
  },

  setFilters: (newFilters) => {
    const currentFilters = get().filters;
    const updatedFilters = { ...currentFilters, ...newFilters };
    set({ filters: updatedFilters });
  },

  setCreateLeadDrawerOpen: (open) =>
    set((state) => ({
      isCreateLeadDrawerOpen: open,
      createLeadPipelineStage: open ? state.createLeadPipelineStage : null,
    })),
  setCreateLeadPipelineStage: (stage) => set({ createLeadPipelineStage: stage }),
  setLeadSidebarOpen: (open) =>
    set((state) => ({
      isLeadSidebarOpen: open,
      selectedLead: open ? state.selectedLead : null,
    })),
  setSelectedLead: (lead) => set({ selectedLead: lead }),
  openLeadSidebar: (lead) => set({ selectedLead: lead, isLeadSidebarOpen: true }),

  moveLead: (leadId, fromColumnId, toColumnId) => {
    get().moveLeadWithData(leadId, fromColumnId, toColumnId);
  },

  moveLeadWithData: (leadId, fromColumnId, toColumnId, destinationIndex) => {
    const { columns } = get();
    
    // Find the lead first before modifying columns
    const sourceColumn = columns.find((c) => c.id === fromColumnId);
    const lead = sourceColumn?.leads.find((l) => String(l.id) === leadId);
    
    if (!lead) return;
    
    const newColumns = columns.map((column) => {
      if (column.id === fromColumnId) {
        // Remove lead from source column
        return {
          ...column,
          leads: column.leads.filter((l) => String(l.id) !== leadId),
        };
      }
      if (column.id === toColumnId) {
        // Add lead to target column with updated data
        const leads = [...column.leads];
        if (destinationIndex === undefined) {
          leads.push(lead);
        } else {
          const index = Math.max(0, Math.min(destinationIndex, leads.length));
          leads.splice(index, 0, lead);
        }

        return {
          ...column,
          leads,
        };
      }
      return column;
    });

    // Update counts (exclure les leads perdus)
    const updatedColumns = newColumns.map((column) => ({
      ...column,
      count: column.leads.length,
    }));

    set({ columns: updatedColumns });
  },

  reorderLeadInColumn: (leadId, columnId, newIndex) => {
    const { columns } = get();
    const newColumns = columns.map((column) => {
      if (column.id === columnId) {
        const leads = [...column.leads];
        const currentIndex = leads.findIndex((l) => String(l.id) === leadId);
        
        if (currentIndex === -1) return column;
        
        // If it's the same position, no need to reorder
        if (currentIndex === newIndex) return column;
        
        // Remove the lead from its current position
        const [lead] = leads.splice(currentIndex, 1);
        
        // Insert at new position (clamp to valid range)
        const finalIndex = Math.max(0, Math.min(newIndex, leads.length));
        leads.splice(finalIndex, 0, lead);
        
        return {
          ...column,
          leads,
        };
      }
      return column;
    });

    set({ columns: newColumns });
  },

  setDraggedLead: (lead, fromColumnId) =>
    set({ draggedLead: lead, draggedFromColumn: fromColumnId }),

  updateColumnCount: (columnId) => {
    const { columns } = get();
    const newColumns = columns.map((column) => {
      if (column.id === columnId) {
        return {
          ...column,
          count: column.leads.length,
        };
      }
      return column;
    });
    set({ columns: newColumns });
  },

}));

