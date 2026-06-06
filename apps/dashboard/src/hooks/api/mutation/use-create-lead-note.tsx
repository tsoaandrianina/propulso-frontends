import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createLeadNote,
  type LeadNoteCreatePayload,
  type LeadNoteResponse,
} from '@/features/leads/services';

const invalidateLeadQueries = (
  queryClient: ReturnType<typeof useQueryClient>,
  leadId?: number | null,
) => {
  queryClient.invalidateQueries({ queryKey: ['leads'] });
  queryClient.invalidateQueries({ queryKey: ['leads-infinite'] });
  queryClient.invalidateQueries({ queryKey: ['leads-column-totals'] });
  if (leadId) {
    queryClient.invalidateQueries({ queryKey: ['lead', leadId] });
  }
};

export function useCreateLeadNote(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<LeadNoteResponse, Error, LeadNoteCreatePayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return createLeadNote(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}
