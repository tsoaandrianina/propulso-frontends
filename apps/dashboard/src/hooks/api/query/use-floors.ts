import type { Floor } from '@/features/floors/schemas';
import { fetchFloors } from '@/features/floors/services';
import type { ResponseModel } from '@/models';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

interface UseFloorsOptions {
  pageSize?: number;
}

export function useFloorsQuery({ pageSize = 10 }: UseFloorsOptions = {}) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState<string | undefined>(undefined);

  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    ResponseModel<Floor>,
    Error
  >({
    queryKey: ['floors', page, pageSize, search],
    queryFn: () => fetchFloors(page, pageSize, search),
    placeholderData: (previousData) => previousData,
  });

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize],
  );

  return {
    floors: data?.data ?? [],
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

export function useInfiniteFloorsQuery({
  pageSize = 10,
}: UseFloorsOptions = {}) {
  const [search, setSearch] = useState<string | undefined>(undefined);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ['floors-infinite', pageSize, search],
    queryFn: ({ pageParam = 0 }) => fetchFloors(pageParam, pageSize, search),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize);
      const nextPage = allPages.length;
      return nextPage < maxPages ? nextPage : undefined;
    },
    placeholderData: (previousData) => previousData,
  });

  const floors = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0;
  }, [data]);

  return {
    floors,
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
