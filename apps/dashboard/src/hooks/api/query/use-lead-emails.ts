import { useQuery } from '@tanstack/react-query';
import {
  fetchLeadEmails,
  type LeadEmailMessageResponse,
  type LeadEmailVisibility,
} from '@/features/leads/services';

export function useLeadEmailsQuery(
  leadId?: number | null,
  visibility: LeadEmailVisibility = 'all',
) {
  return useQuery<LeadEmailMessageResponse[], Error>({
    queryKey: ['lead-emails', leadId, visibility],
    queryFn: () => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return fetchLeadEmails(leadId, visibility);
    },
    enabled: !!leadId,
    staleTime: 15_000,
  });
}
