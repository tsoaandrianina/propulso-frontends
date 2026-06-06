import {
  createApartment,
  deleteApartment,
  updateApartment,
} from '@/features/apartments/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * @param {object} options
 * @param {number | null | undefined} options.id
 */
export function useSaveApartment({ id }: { id?: number | null }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FormData) => {
      if (id) {
        return await updateApartment(id, data);
      }

      return await createApartment(data);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apartments'] });
      queryClient.invalidateQueries({ queryKey: ['programs-stats'] });
    },

    onError: (error) => {
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      throw new Error("Une erreur est survenue lors de la sauvegarde de l'appartement.");
    },
  });
}

export function useDeleteApartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteApartment,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apartments'] });
      queryClient.invalidateQueries({ queryKey: ['programs-stats'] });
    },

    onError: (error) => {
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      throw new Error("Une erreur est survenue lors de la suppression de l'appartement.");
    },
  });
}
