import { fetchTaskBoardColumns } from '@/features/tasks/services/task-board'
import { useQuery } from '@tanstack/react-query'

export function useTaskBoardColumnsQuery() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['task-board-columns'],
    queryFn: fetchTaskBoardColumns,
    staleTime: 60_000,
  })

  return {
    columns: data ?? [],
    isLoading,
    isError,
    refetch,
  }
}
