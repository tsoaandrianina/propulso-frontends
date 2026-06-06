import type { Task } from '@/features/tasks/data/schema'
import { fetchTasks, type TaskListFilters } from '@/features/tasks/services'
import type { ResponseModel } from '@/models'
import {
  useInfiniteQuery,
  useQuery,
  type InfiniteData,
} from '@tanstack/react-query'
import { useMemo, useState } from 'react'

interface UseTasksOptions {
  pageSize?: number
  filters?: TaskListFilters
}

export function useTasksQuery({ pageSize = 50, filters }: UseTasksOptions = {}) {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState<string | undefined>(undefined)

  const queryFilters: TaskListFilters = useMemo(
    () => ({
      ...filters,
      filter: search ?? filters?.filter ?? undefined,
    }),
    [filters, search]
  )

  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    ResponseModel<Task>,
    Error
  >({
    queryKey: [
      'tasks',
      page,
      pageSize,
      queryFilters.filter ?? null,
      queryFilters.taskType ?? null,
      queryFilters.priority ?? null,
      queryFilters.leadId ?? null,
      queryFilters.assignedToMe ?? false,
    ],
    queryFn: () => fetchTasks(page, pageSize, queryFilters),
    placeholderData: (previousData) => previousData,
  })

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize]
  )

  return {
    tasks: data?.data ?? [],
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
  }
}

export function useInfiniteTasksQuery({
  pageSize = 20,
  filters,
}: UseTasksOptions = {}) {
  const [search, setSearch] = useState<string | undefined>(undefined)

  const queryFilters: TaskListFilters = useMemo(
    () => ({
      ...filters,
      filter: search ?? filters?.filter ?? undefined,
    }),
    [filters, search]
  )

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery<
    ResponseModel<Task>,
    Error,
    InfiniteData<ResponseModel<Task>>,
    [
      'tasks-infinite',
      number,
      string | null,
      string | null,
      string | null,
      number | null,
      boolean,
      number | null
    ],
    number
  >({
    queryKey: [
      'tasks-infinite',
      pageSize,
      queryFilters.filter ?? null,
      queryFilters.taskType ?? null,
      queryFilters.priority ?? null,
      queryFilters.leadId ?? null,
      queryFilters.assignedToMe ?? false,
      queryFilters.boardColumnId ?? null,
    ],
    queryFn: ({ pageParam = 0 }: { pageParam?: number }) =>
      fetchTasks(pageParam, pageSize, queryFilters),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize)
      const nextPage = allPages.length
      return nextPage < maxPages ? nextPage : undefined
    },
    placeholderData: (previousData) => previousData,
  })

  const tasks = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? []
  }, [data])

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0
  }, [data])

  return {
    tasks,
    total,
    search,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    setSearch,
  }
}
