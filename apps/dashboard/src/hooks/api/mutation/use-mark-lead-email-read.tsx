import { useMutation, useQueryClient } from '@tanstack/react-query';
import { patchLeadEmailRead, type LeadEmailMessageResponse } from '@/features/leads/services';

export function useMarkLeadEmailRead(leadId: number | null) {
  const queryClient = useQueryClient();
  return useMutation<
    LeadEmailMessageResponse,
    Error,
    { messageId: number; read: boolean }
  >({
    mutationFn: ({ messageId, read }) => {
      if (!leadId) throw new Error('Lead ID is required');
      return patchLeadEmailRead(leadId, messageId, read);
    },
    onSuccess: () => {
      if (leadId) {
        void queryClient.invalidateQueries({ queryKey: ['lead-emails', leadId] });
      }
    },
  });
}
