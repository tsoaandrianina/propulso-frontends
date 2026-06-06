import {
  fetchApartments,
  type ApartmentsResponse,
} from '@/features/apartments/services'; // Updated import path and type
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

interface UseApartmentsOptions {
  pageSize?: number;
  program?: number;
  initialSearch?: string | null;
  typologies?: string[] | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  status?: string | null;
}

export function useApartmentsQuery({
  pageSize = 10,
  program,
  initialSearch = null,
  typologies,
  minPrice,
  maxPrice,
  status,
}: UseApartmentsOptions = {}) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState<string | null>(initialSearch);
  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    ApartmentsResponse,
    Error
  >({
    queryKey: [
      'apartments',
      page,
      pageSize,
      search,
      program,
      typologies,
      minPrice,
      maxPrice,
      status,
    ],
    queryFn: () =>
      fetchApartments(
        page,
        pageSize,
        search,
        program,
        typologies,
        minPrice,
        maxPrice,
        status,
      ),
    placeholderData: (previousData) => previousData,
  });

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize],
  );

  return {
    apartments: data?.data ?? [],
    total: data?.total ?? 0,
    page,
    totalPages,
    search,
    setPage,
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
    setSearch,
  };
}

export function useInfiniteApartmentsQuery({
  pageSize = 10,
  program,
  initialSearch = null,
  typologies,
  minPrice,
  maxPrice,
  status,
}: UseApartmentsOptions = {}) {
  const [search, setSearch] = useState<string | null>(initialSearch);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: [
      'apartments-infinite',
      pageSize,
      search,
      program,
      typologies,
      minPrice,
      maxPrice,
      status,
    ],
    queryFn: ({ pageParam = 0 }) =>
      fetchApartments(
        pageParam,
        pageSize,
        search,
        program,
        typologies,
        minPrice,
        maxPrice,
        status,
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize);
      const nextPage = allPages.length;
      return nextPage < maxPages ? nextPage : undefined;
    },
    placeholderData: (previousData) => previousData,
  });

  const apartments = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0;
  }, [data]);

  return {
    apartments,
    total,
    search,
    isLoading,
    isFetching,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    setSearch,
  };
}
