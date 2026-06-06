import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createLeadRequest } from '@/features/leads/services';
import type { LeadForm } from '@/features/leads/schemas';

export function useCreateLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LeadForm) => createLeadRequest(payload),
    onSuccess: (_data, variables) => {
      const pipelineStage = variables.pipelineStage?.trim() || 'Nouveaux prospects';

      queryClient.invalidateQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          query.queryKey[0] === 'leads' &&
          query.queryKey[3] === pipelineStage,
      });
      queryClient.invalidateQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          query.queryKey[0] === 'leads-infinite' &&
          query.queryKey[2] === pipelineStage,
      });
      queryClient.invalidateQueries({ queryKey: ['leads-column-totals'] });
    },
  });
}
