import {
  fetchPrograms,
  fetchDeletedPrograms,
  fetchProgramStats,
  fetchProgramById,
  fetchDvfBenchmark,
  fetchProgramProblems,
  type ProgramsResponse,
  type ProgramStatsResponse,
  type ProgramsQueryFilters,
  type DvfBenchmarkResponse,
  type ProgramProblemResponse,
} from '@/features/programs/services';
import {
  useInfiniteQuery,
  useQuery,
  type InfiniteData,
} from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useAuth } from '@/stores/authStore';

interface UseProgramsOptions {
  pageSize?: number;
  filters?: ProgramsQueryFilters;
}

export function useProgramsQuery({
  pageSize = 10,
  filters,
}: UseProgramsOptions = {}) {
  const [page, setPage] = useState(0);

  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    ProgramsResponse,
    Error
  >({
    queryKey: ['programs', page, pageSize, filters],
    queryFn: () => fetchPrograms(page, pageSize, filters),
    placeholderData: (previousData) => previousData,
  });

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize],
  );

  return {
    programs: data?.data ?? [],
    total: data?.total ?? 0,
    page,
    totalPages,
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
  };
}

export function useProgramStatsQuery() {
  const { accessToken } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery<
    ProgramStatsResponse,
    Error
  >({
    queryKey: ['programs-stats'],
    queryFn: fetchProgramStats,
    enabled: !!accessToken,
  });

  return {
    stats: data,
    isLoading,
    isError,
    refetch,
  };
}

export function useProgramQuery(programId?: number | null) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['program', programId],
    queryFn: () => fetchProgramById(programId as number),
    enabled: typeof programId === 'number' && !Number.isNaN(programId),
  });

  return {
    program: data,
    isLoading,
    isError,
    refetch,
  };
}

export function useProgramProblemsQuery(programId?: number | null) {
  const { data, isLoading, isError, refetch } = useQuery<ProgramProblemResponse[], Error>({
    queryKey: ['program-problems', programId],
    queryFn: () => fetchProgramProblems(programId as number),
    enabled: typeof programId === 'number' && !Number.isNaN(programId),
  });

  return { problems: data ?? [], isLoading, isError, refetch };
}

export function useDvfBenchmarkQuery(codeInsee?: string | null) {
  const { data, isLoading, isError, refetch } = useQuery<DvfBenchmarkResponse, Error>({
    queryKey: ['dvf-benchmark', codeInsee],
    queryFn: () => fetchDvfBenchmark(codeInsee as string),
    enabled: !!codeInsee && codeInsee.length >= 4,
    staleTime: 1000 * 60 * 60 * 24, // 24h cache
  });

  return { benchmark: data, isLoading, isError, refetch };
}

export function useDeletedProgramsQuery({
  pageSize = 10,
  filters,
}: { pageSize?: number; filters?: ProgramsQueryFilters } = {}) {
  const [page, setPage] = useState(0);

  const { data, isLoading, isError, refetch, isFetching } = useQuery<ProgramsResponse, Error>({
    queryKey: ['programs-deleted', page, pageSize, filters],
    queryFn: () => fetchDeletedPrograms(page, pageSize, filters),
    placeholderData: (previousData) => previousData,
  });

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize],
  );

  return {
    programs: data?.data ?? [],
    total: data?.total ?? 0,
    page,
    totalPages,
    setPage,
    isLoading,
    isFetching,
    isError,
    refetch,
    canGoNext: page < totalPages - 1,
    canGoPrev: page > 0,
    next: () => setPage((p) => (p < totalPages - 1 ? p + 1 : p)),
    prev: () => setPage((p) => (p > 0 ? p - 1 : p)),
  };
}

export function useInfiniteProgramsQuery({
  pageSize = 10,
  filters,
}: UseProgramsOptions = {}) {
  const [search, setSearch] = useState<string | undefined>(undefined);
  const mergedFilters = useMemo<ProgramsQueryFilters>(() => {
    const trimmedSearch = search?.trim();
    return {
      ...filters,
      name: trimmedSearch ? trimmedSearch : filters?.name,
    };
  }, [filters, search]);

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery<
    ProgramsResponse,
    Error,
    InfiniteData<ProgramsResponse>,
    ['programs-infinite', number, ProgramsQueryFilters],
    number
  >({
    queryKey: ['programs-infinite', pageSize, mergedFilters],
    queryFn: ({ pageParam = 0 }: { pageParam?: number }) =>
      fetchPrograms(pageParam, pageSize, mergedFilters),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize);
      const nextPage = allPages.length;
      return nextPage < maxPages ? nextPage : undefined;
    },
    placeholderData: (previousData) => previousData,
  });

  const programs = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0;
  }, [data]);

  return {
    programs,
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