import { useMutation } from '@tanstack/react-query';
import {
  smartImportLead,
  type LeadSmartImportRequest,
  type LeadSmartImportResponse,
} from '@/features/leads/services';

export function useLeadSmartImport() {
  return useMutation<LeadSmartImportResponse, Error, LeadSmartImportRequest>({
    mutationFn: (payload) => smartImportLead(payload),
  });
}
