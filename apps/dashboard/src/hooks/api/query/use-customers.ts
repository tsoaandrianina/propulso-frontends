import { fetchCustomers, type CustomersResponse } from '@/features/clients/services';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

interface UseCustomersOptions {
  pageSize?: number;
  filter?: string | null;
}

export function useInfiniteCustomersQuery({
  pageSize = 10,
  filter = null,
}: UseCustomersOptions = {}) {
  const normalizedFilter = filter && filter.trim() !== '' ? filter.trim() : null;
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['customers', pageSize, normalizedFilter],
    queryFn: ({ pageParam = 0 }) =>
      fetchCustomers(pageParam, pageSize, normalizedFilter),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize);
      const nextPage = allPages.length;
      return nextPage < maxPages ? nextPage : undefined;
    },
    placeholderData: (previousData) => previousData,
  });

  const customers = useMemo(() => {
    return data?.pages.flatMap((page: CustomersResponse) => page.data) ?? [];
  }, [data]);

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0;
  }, [data]);

  return {
    customers,
    total,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
  };
}
