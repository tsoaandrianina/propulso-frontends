import { useQuery } from '@tanstack/react-query';
import { listLeadVoiceCalls } from '@/features/leads/services';

export function useLeadVoiceCalls(leadId: number | null) {
  return useQuery({
    queryKey: ['leads', leadId, 'voice-calls'],
    queryFn: () => listLeadVoiceCalls(leadId!),
    enabled: leadId != null,
  });
}
