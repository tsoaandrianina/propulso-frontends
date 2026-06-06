import type { FloorForm } from '@/features/floors/schemas';
import {
  createFloor,
  deleteFloor,
  updateFloor,
} from '@/features/floors/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useSaveFloor({ id }: { id?: number | null }) {
  const queryFloor = useQueryClient();

  return useMutation({
    mutationFn: async (data: FloorForm) => {
      if (data.isEdit && id) {
        return updateFloor(id, data);
      }
      return createFloor(data);
    },
    onSuccess: () => {
      queryFloor.invalidateQueries({ queryKey: ['floors'] });
    },
  });
}

export function useDeleteFloor() {
  const queryFloor = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteFloor(id),
    onSuccess: () => {
      queryFloor.invalidateQueries({ queryKey: ['floors'] });
    },
  });
}
