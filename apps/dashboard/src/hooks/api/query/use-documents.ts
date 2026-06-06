import {
  fetchDocumentById,
  fetchDocuments,
  type DocumentsResponse,
} from '@/features/documents-contracts/services';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

interface UseDocumentsOptions {
  pageSize?: number;
  initialSearch?: string | null;
  initialStatus?: string | null;
}

/**
 * Hook to fetch the list of documents
 */
export function useDocuments({
  pageSize = 10,
  initialSearch = null,
  initialStatus = null,
}: UseDocumentsOptions = {}) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState<string | null>(initialSearch);
  const [status, setStatus] = useState<string | null>(initialStatus);

  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    DocumentsResponse,
    Error
  >({
    queryKey: ['documents-contracts', page, pageSize, search, status],
    queryFn: () => fetchDocuments({ page, size: pageSize, search, status }),
    placeholderData: (previousData) => previousData,
  });

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize],
  );

  return {
    documents: data?.data ?? [],
    total: data?.total ?? 0,
    page,
    totalPages,
    search,
    status,
    setPage,
    setSearch,
    setStatus,
    isLoading,
    isFetching,
    isError,
    refetch,
    canGoNext: page < totalPages - 1,
    canGoPrev: page > 0,
    next: () => setPage((p) => (p < totalPages - 1 ? p + 1 : p)),
    prev: () => setPage((p) => (p > 0 ? p - 1 : p)),
    first: () => setPage(0),
    last: () => setPage(totalPages - 1),
  };
}

/**
 * Hook to fetch the details of a specific document
 */
export function useDocument(documentId: string | null) {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['document', documentId],
    queryFn: () => {
      if (!documentId) {
        throw new Error('Document ID is required');
      }
      return fetchDocumentById(documentId);
    },
    enabled: !!documentId,
    placeholderData: (previousData) => previousData,
  });

  return {
    document: data?.data,
    isLoading,
    isFetching,
    isError,
    refetch,
  };
}

