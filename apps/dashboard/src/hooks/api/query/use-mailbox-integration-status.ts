import { useQuery } from '@tanstack/react-query';
import { fetchMailboxIntegrationStatus, type MailboxIntegrationStatus } from '@/features/leads/services';

export function useMailboxIntegrationStatus() {
  return useQuery<MailboxIntegrationStatus, Error>({
    queryKey: ['email-integration-status'],
    queryFn: () => fetchMailboxIntegrationStatus(),
    staleTime: 30_000,
  });
}
