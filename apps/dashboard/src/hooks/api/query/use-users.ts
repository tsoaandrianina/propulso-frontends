import { fetchUsers, type UsersQueryFilters } from '@/features/users/services'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useMemo, useState, useEffect } from 'react'
import type { UsersResponse, UserRole } from '@/features/users/data/schema'
import { useAuth } from '@/stores/authStore'

interface UseUsersOptions {
  pageSize?: number
  role?: UserRole
}

export function useUsersQuery({ pageSize = 10 }: UseUsersOptions = {}) {
  const { accessToken } = useAuth()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState<string | undefined>(undefined)
  const [role, setRole] = useState<UserRole | undefined>(undefined)

  const filters = useMemo<UsersQueryFilters>(() => {
    const trimmedSearch = search?.trim()
    return {
      search: trimmedSearch ? trimmedSearch : undefined,
      role,
    }
  }, [search, role])

  useEffect(() => {
    setPage(0)
  }, [search, role, pageSize])

  const { data, isLoading, isError, refetch, isFetching } = useQuery<
    UsersResponse,
    Error
  >({
    queryKey: ['users', page, pageSize, filters],
    queryFn: () => fetchUsers(page, pageSize, filters),
    enabled: !!accessToken,
    placeholderData: (previousData) => previousData,
  })

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / pageSize) : 0),
    [data, pageSize]
  )

  return {
    users: data?.data ?? [],
    total: data?.total ?? 0,
    page,
    totalPages,
    search,
    role,
    setPage,
    setSearch,
    setRole,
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
  }
}

export function useInfiniteUsersQuery({ pageSize = 20 }: UseUsersOptions = {}) {
  const { accessToken } = useAuth()
  const [search, setSearch] = useState<string | undefined>(undefined)
  const [role, setRole] = useState<UserRole | undefined>(undefined)

  const filters = useMemo<UsersQueryFilters>(() => {
    const trimmedSearch = search?.trim()
    return {
      search: trimmedSearch ? trimmedSearch : undefined,
      role,
    }
  }, [search, role])

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ['users-infinite', pageSize, filters],
    queryFn: ({ pageParam = 0 }) => fetchUsers(pageParam, pageSize, filters),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const maxPages = Math.ceil(lastPage.total / pageSize)
      const nextPage = allPages.length
      return nextPage < maxPages ? nextPage : undefined
    },
    placeholderData: (previousData) => previousData,
    enabled: !!accessToken,
  })

  const users = useMemo(() => {
    return data?.pages.flatMap((page: UsersResponse) => page.data) ?? []
  }, [data])

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0
  }, [data])

  return {
    users,
    total,
    search,
    role,
    isLoading,
    isFetching,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    setSearch,
    setRole,
  }
}
