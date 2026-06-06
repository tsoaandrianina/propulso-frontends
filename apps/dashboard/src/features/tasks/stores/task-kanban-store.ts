import { create } from 'zustand'
import type { Task, TaskBoardColumn } from '../data/schema'

export interface TaskKanbanFilters {
  searchQuery: string
  taskType: string | null
  priority: string | null
  assignedToMe: boolean
}

interface TaskKanbanStore {
  columns: TaskBoardColumn[]
  filters: TaskKanbanFilters
  draggedTask: Task | null
  draggedFromColumnId: number | null
  isCreateColumnDialogOpen: boolean
  isEditColumnDialogOpen: boolean
  editingColumn: TaskBoardColumn | null

  setColumns: (columns: TaskBoardColumn[]) => void
  setFilters: (filters: Partial<TaskKanbanFilters>) => void
  setDraggedTask: (task: Task | null, fromColumnId: number | null) => void
  setCreateColumnDialogOpen: (open: boolean) => void
  setEditColumnDialogOpen: (open: boolean) => void
  setEditingColumn: (column: TaskBoardColumn | null) => void
}

export const useTaskKanbanStore = create<TaskKanbanStore>((set, get) => ({
  columns: [],
  filters: {
    searchQuery: '',
    taskType: null,
    priority: null,
    assignedToMe: false,
  },
  draggedTask: null,
  draggedFromColumnId: null,
  isCreateColumnDialogOpen: false,
  isEditColumnDialogOpen: false,
  editingColumn: null,

  setColumns: (columns) => set({ columns }),

  setFilters: (newFilters) => {
    const currentFilters = get().filters
    set({ filters: { ...currentFilters, ...newFilters } })
  },

  setDraggedTask: (task, fromColumnId) =>
    set({ draggedTask: task, draggedFromColumnId: fromColumnId }),

  setCreateColumnDialogOpen: (open) => set({ isCreateColumnDialogOpen: open }),
  setEditColumnDialogOpen: (open) => set({ isEditColumnDialogOpen: open }),
  setEditingColumn: (column) => set({ editingColumn: column }),
}))
