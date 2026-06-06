import { z } from 'zod';

export const customerResponseSchema = z.object({
  id: z.number().int().nullable(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  image: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
});

export const customersResponseSchema = z.object({
  data: z.array(customerResponseSchema),
  total: z.number(),
  page: z.number(),
  size: z.number(),
});

export type CustomerResponse = z.infer<typeof customerResponseSchema>;
export type CustomersResponse = z.infer<typeof customersResponseSchema>;

export interface CustomerImportItemRequest {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
}

export interface CustomerImportRequest {
  customers: CustomerImportItemRequest[];
  updateDuplicates: boolean;
}

export interface CustomerImportValidationError {
  rowIndex: number;
  errors: string[];
}

export interface CustomerImportValidationResponse {
  valid: boolean;
  errors: CustomerImportValidationError[];
}
