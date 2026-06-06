import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  sendLeadEmail,
  type LeadEmailMessageResponse,
  type LeadEmailSendPayload,
} from '@/features/leads/services';

export function useSendLeadEmail(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<LeadEmailMessageResponse, Error, LeadEmailSendPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return sendLeadEmail(leadId, payload);
    },
    onSuccess: () => {
      if (leadId) {
        queryClient.invalidateQueries({ queryKey: ['lead-emails', leadId] });
      }
    },
  });
}
