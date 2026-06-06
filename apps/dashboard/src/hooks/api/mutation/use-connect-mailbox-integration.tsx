import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  connectMailboxIntegration,
  type MailboxIntegrationConnectPayload,
  type MailboxIntegrationStatus,
} from '@/features/leads/services';

export function useConnectMailboxIntegration() {
  const queryClient = useQueryClient();
  return useMutation<MailboxIntegrationStatus, Error, MailboxIntegrationConnectPayload>({
    mutationFn: (payload) => connectMailboxIntegration(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-integration-status'] });
    },
  });
}
