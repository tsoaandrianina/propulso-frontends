import type {
  Document,
  DocumentDetailResponse,
  DocumentsResponse,
} from '../schemas';
import {
  delay,
  filterDocuments,
  MOCK_DOCUMENTS,
  paginateDocuments,
} from '../schemas/data';

export type { Document, DocumentDetailResponse, DocumentsResponse } from '../schemas';

export interface FetchDocumentsParams {
  page?: number;
  size?: number;
  search?: string | null;
  status?: string | null;
}

/**
 * Fetch the list of documents and contracts
 */
export const fetchDocuments = async (
  params: FetchDocumentsParams = {},
): Promise<DocumentsResponse> => {
  const { page = 0, size = 10, search = null, status = null } = params;

  // Simulate an API call delay (500ms)
  await delay(500);

  // Filter the documents according to the criteria
  const filtered = filterDocuments(MOCK_DOCUMENTS, search, status);

  // Paginate the results
  const result = paginateDocuments(filtered, page, size);

  return result;
};

/**
 * Fetch the details of a specific document
 */
export const fetchDocumentById = async (id: string): Promise<DocumentDetailResponse> => {
  // Simulate an API call delay (300ms)
  await delay(300);

  const document = MOCK_DOCUMENTS.find((doc) => doc.id === id);

  if (!document) {
    throw new Error(`Document with id ${id} not found`);
  }

  return {
    data: document,
  };
};

/**
 * Download a document
 * TODO: Implement when the API will be available
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const downloadDocument = async (_id: string): Promise<Blob> => {
  await delay(300);
  // For now, we simulate just the delay
  // When the API will be available, use:
  // const response = await api.get(`/documents-contracts/${id}/download`, {
  //   responseType: 'blob',
  // });
  // return response.data;
  throw new Error('Download not implemented yet');
};

/**
 * Import a new document
 * TODO: Implement when the API will be available
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const uploadDocument = async (_formData: FormData): Promise<Document> => {
  await delay(500);
  // For now, we simulate just the delay
  // When the API will be available, use:
  // const response = await api.post('/documents-contracts/upload', formData, {
  //   headers: { 'Content-Type': 'multipart/form-data' },
  // });
  // return response.data;
  throw new Error('Upload not implemented yet');
};

