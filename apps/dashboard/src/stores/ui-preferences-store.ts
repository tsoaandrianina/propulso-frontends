import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ProgramViewMode = 'grid' | 'list';
export type LeadsViewMode = 'kanban' | 'list';

interface UiPreferencesState {
  programsViewMode: ProgramViewMode;
  setProgramsViewMode: (mode: ProgramViewMode) => void;
  leadsViewMode: LeadsViewMode;
  setLeadsViewMode: (mode: LeadsViewMode) => void;
  showFinancialStatus: boolean;
  setShowFinancialStatus: (value: boolean) => void;
}

export const useUiPreferencesStore = create<UiPreferencesState>()(
  persist(
    (set) => ({
      programsViewMode: 'grid',
      setProgramsViewMode: (mode) => set({ programsViewMode: mode }),
      leadsViewMode: 'kanban',
      setLeadsViewMode: (mode) => set({ leadsViewMode: mode }),
      showFinancialStatus: true,
      setShowFinancialStatus: (value) => set({ showFinancialStatus: value }),
    }),
    {
      name: 'ui-preferences',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        programsViewMode: state.programsViewMode,
        leadsViewMode: state.leadsViewMode,
        showFinancialStatus: state.showFinancialStatus,
      }),
    },
  ),
);
