import type { Program, ProgramForm } from '@/features/programs/schemas';
import {
  createProgram,
  deleteProgram,
  restoreProgram,
  updateProgram,
} from '@/features/programs/services';
import { buildProgramFormData } from '@/features/programs/utils/form-data';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useSaveProgram({ id }: { id?: number | null }) {
  const queryProgram = useQueryClient();

  return useMutation<Program, Error, ProgramForm>({
    mutationFn: async (data: ProgramForm) => {
      const formData = buildProgramFormData(data);
      if (data.isEdit && id) {
        return updateProgram(id, formData);
      }
      return createProgram(formData);
    },
    onSuccess: () => {
      queryProgram.invalidateQueries({ queryKey: ['programs'] });
      queryProgram.invalidateQueries({ queryKey: ['programs-stats'] });
      queryProgram.invalidateQueries({ queryKey: ['programs-infinite'] });
      if (id) {
        queryProgram.invalidateQueries({ queryKey: ['program', id] });
      }
    },
  });
}

export function useDeleteProgram() {
  const queryProgram = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteProgram(id),
    onSuccess: () => {
      queryProgram.invalidateQueries({ queryKey: ['programs'] });
      queryProgram.invalidateQueries({ queryKey: ['programs-stats'] });
      queryProgram.invalidateQueries({ queryKey: ['programs-infinite'] });
      queryProgram.invalidateQueries({ queryKey: ['programs-deleted'] });
    },
  });
}

export function useRestoreProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => restoreProgram(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      queryClient.invalidateQueries({ queryKey: ['programs-stats'] });
      queryClient.invalidateQueries({ queryKey: ['programs-infinite'] });
      queryClient.invalidateQueries({ queryKey: ['programs-deleted'] });
    },
  });
}
