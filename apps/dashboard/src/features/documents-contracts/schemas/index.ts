import { z } from 'zod';

/**
 * Zod schema for document status
 */
export const documentStatusSchema = z.object({
  label: z.string().describe('Status label'),
  color: z.enum(['green', 'orange', 'red']).describe('Status color'),
});

/**
 * Zod schema for a document
 */
export const documentSchema = z.object({
  id: z.string().describe('Document unique identifier'),
  clientName: z.string().describe('Client full name'),
  clientPhone: z.string().describe('Client phone number'),
  clientAvatar: z.string().url().describe('Client avatar image URL'),
  lotId: z.string().describe('Lot identifier'),
  documentType: z.string().describe('Type of document'),
  date: z.string().describe('Document date'),
  status: documentStatusSchema.describe('Document status'),
  // Optional fields for action panel
  clientEmail: z.string().email().optional().describe('Client email address'),
  programName: z.string().optional().describe('Program name'),
  contractValue: z.string().optional().describe('Contract value'),
  documentFileName: z.string().optional().describe('Document file name'),
  documentSignedDate: z.string().optional().describe('Document signed date'),
});

/**
 * Zod schema for documents list response
 */
export const documentsResponseSchema = z.object({
  data: z.array(documentSchema).describe('List of documents'),
  total: z.number().int().min(0).describe('Total number of documents'),
  page: z.number().int().min(0).describe('Current page number'),
  size: z.number().int().min(1).describe('Page size'),
});

/**
 * Zod schema for single document response
 */
export const documentDetailResponseSchema = z.object({
  data: documentSchema.describe('Document details'),
});

/**
 * TypeScript types derived from Zod schemas
 */
export type DocumentStatus = z.infer<typeof documentStatusSchema>;
export type Document = z.infer<typeof documentSchema>;
export type DocumentsResponse = z.infer<typeof documentsResponseSchema>;
export type DocumentDetailResponse = z.infer<typeof documentDetailResponseSchema>;

