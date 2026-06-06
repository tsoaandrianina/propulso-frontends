import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createLeadTask,
  type LeadTaskCreatePayload,
  type LeadTaskResponse,
} from '@/features/leads/services';

const invalidateLeadQueries = (
  queryClient: ReturnType<typeof useQueryClient>,
  leadId?: number | null,
) => {
  queryClient.invalidateQueries({ queryKey: ['leads'] });
  queryClient.invalidateQueries({ queryKey: ['leads-infinite'] });
  queryClient.invalidateQueries({ queryKey: ['leads-column-totals'] });
  queryClient.invalidateQueries({ queryKey: ['tasks'] });
  if (leadId) {
    queryClient.invalidateQueries({ queryKey: ['lead', leadId] });
  }
};

export function useCreateLeadTask(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<LeadTaskResponse, Error, LeadTaskCreatePayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return createLeadTask(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}
