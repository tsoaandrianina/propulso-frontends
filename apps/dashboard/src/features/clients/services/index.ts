import api from '@/lib/axios';
import type {
  CustomerImportRequest,
  CustomerImportValidationResponse,
  CustomerResponse,
  CustomersResponse,
} from '../schemas';

export const fetchCustomers = async (
  page: number,
  size: number,
  filter?: string | null,
): Promise<CustomersResponse> => {
  const response = await api.get<CustomersResponse>('/customers', {
    params: {
      page,
      size,
      filter: filter?.trim() ? filter : undefined,
    },
  });

  return response.data;
};

export const validateCustomerImport = async (
  payload: CustomerImportRequest,
): Promise<CustomerImportValidationResponse> => {
  const response = await api.post<CustomerImportValidationResponse>(
    '/customers/import/validate',
    payload,
  );

  return response.data;
};

export const importCustomers = async (
  payload: CustomerImportRequest,
): Promise<CustomerResponse[]> => {
  const response = await api.post<CustomerResponse[]>(
    '/customers/import',
    payload,
  );

  return response.data;
};
