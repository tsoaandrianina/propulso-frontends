import type { ContactForm } from '@/features/leads/schemas';
import {
  createLead,
  deleteLead,
  generateOfferLink,
  patchLeadActivity,
  patchLeadCustomer,
  patchLeadDetails,
  patchLeadArchive,
  patchLeadFinancingStatus,
  patchLeadOffer,
  updateLead,
  type LeadActivityPatchPayload,
  type LeadCustomerPatchPayload,
  type LeadDetailsPatchPayload,
  type LeadArchivePatchPayload,
  type LeadFinancingStatusPatchPayload,
  type LeadOfferPatchPayload,
  type OfferLinkResponse,
} from '@/features/leads/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';

function convertToFormData<
  T extends Record<string, string | File | undefined | null>,
>(data: T, requiredFields: Array<keyof T> = []): FormData {
  const formData = new FormData();

  (Object.entries(data) as Array<[keyof T, T[keyof T]]>).forEach(
    ([key, value]) => {
      const isRequired = requiredFields.includes(key);
      const hasValue = value !== undefined && value !== null && value !== '';

      if (isRequired || hasValue) {
        if (value instanceof File) {
          // Only append File objects (new uploads)
          formData.append(String(key), value);
        } else if (typeof value === 'string' && hasValue) {
          // Append string values (but skip existing logo URLs - they're handled server-side)
          // For companyLogo, if it's a string, it means it's an existing URL, so we don't send it
          if (String(key) !== 'companyLogo') {
            formData.append(String(key), value);
          }
        }
      }
    },
  );

  return formData;
}

export function useSaveLead({ id }: { id?: number | null }) {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, ContactForm>({
    mutationFn: async (data: ContactForm) => {
      const { isEdit, ...contactData } = data; // Exclure isEdit
      const formData = convertToFormData(contactData, [
        'type',
        'email',
        'lastName',
      ]);
      return id && isEdit
        ? updateLead(id, formData)
        : createLead(formData);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }),
  });
}

const invalidateLeadQueries = (queryClient: ReturnType<typeof useQueryClient>, leadId?: number | null) => {
  queryClient.invalidateQueries({ queryKey: ['leads'] });
  queryClient.invalidateQueries({ queryKey: ['leads-infinite'] });
  queryClient.invalidateQueries({ queryKey: ['leads-column-totals'] });
  if (leadId) {
    queryClient.invalidateQueries({ queryKey: ['lead', leadId] });
  }
};

export function usePatchLeadCustomer(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, LeadCustomerPatchPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return patchLeadCustomer(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}

export function usePatchLeadActivity(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, LeadActivityPatchPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return patchLeadActivity(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}

export function usePatchLeadOffer(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, LeadOfferPatchPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return patchLeadOffer(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}

export function usePatchLeadFinancingStatus(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, LeadFinancingStatusPatchPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return patchLeadFinancingStatus(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}

export function usePatchLeadDetails(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, LeadDetailsPatchPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return patchLeadDetails(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}

export function useGenerateOfferLink(leadId?: number | null) {
  return useMutation<OfferLinkResponse, Error>({
    mutationFn: () => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return generateOfferLink(leadId);
    },
  });
}

export function usePatchLeadArchive(leadId?: number | null) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, LeadArchivePatchPayload>({
    mutationFn: (payload) => {
      if (!leadId) {
        throw new Error('Lead ID is required');
      }
      return patchLeadArchive(leadId, payload);
    },
    onSuccess: () => invalidateLeadQueries(queryClient, leadId ?? undefined),
  });
}
