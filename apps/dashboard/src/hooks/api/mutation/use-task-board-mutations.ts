import {
  createTaskBoardColumn,
  updateTaskBoardColumn,
  deleteTaskBoardColumn,
  reorderTaskBoardColumns,
  moveTaskToColumn,
} from '@/features/tasks/services/task-board'
import type { Task } from '@/features/tasks/data/schema'
import type { ResponseModel } from '@/models'
import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'

export function useCreateTaskBoardColumn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: { name: string }) =>
      createTaskBoardColumn(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-board-columns'] })
    },
  })
}

export function useUpdateTaskBoardColumn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      columnId,
      payload,
    }: {
      columnId: number
      payload: { name?: string }
    }) => updateTaskBoardColumn(columnId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-board-columns'] })
    },
  })
}

export function useDeleteTaskBoardColumn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (columnId: number) => deleteTaskBoardColumn(columnId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-board-columns'] })
    },
  })
}

export function useReorderTaskBoardColumns() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (columnIds: number[]) => reorderTaskBoardColumns(columnIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-board-columns'] })
    },
  })
}

export function useMoveTaskToColumn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      taskId,
      boardColumnId,
      position,
    }: {
      taskId: number
      boardColumnId: number | null
      position: number
    }) => moveTaskToColumn(taskId, { boardColumnId, position }),
    onMutate: async ({ taskId, boardColumnId, position }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks-infinite'] })

      const snapshots = queryClient.getQueriesData<InfiniteData<ResponseModel<Task>>>({
        queryKey: ['tasks-infinite'],
      })

      // Find the task data in any cache entry
      let movedTask: Task | undefined
      for (const [, data] of snapshots) {
        if (!data) continue
        for (const page of data.pages) {
          const found = page.data.find((t) => t.id === taskId)
          if (found) {
            movedTask = { ...found, boardColumnId }
            break
          }
        }
        if (movedTask) break
      }

      if (movedTask) {
        const captured = movedTask
        for (const [queryKey, data] of snapshots) {
          if (!data) continue
          const keyColumnId = (queryKey as unknown[])[7] as number | null

          const withoutTask: InfiniteData<ResponseModel<Task>> = {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              data: page.data.filter((t) => t.id !== taskId),
            })),
          }

          if (keyColumnId === boardColumnId && withoutTask.pages.length > 0) {
            // Insert at the drop position in the first page
            const firstPage = withoutTask.pages[0]
            const newData = [...firstPage.data]
            newData.splice(position, 0, captured)
            withoutTask.pages[0] = { ...firstPage, data: newData }
          }

          queryClient.setQueryData(queryKey, withoutTask)
        }
      }

      return { snapshots }
    },
    onError: (_err, _vars, context) => {
      if (context?.snapshots) {
        for (const [queryKey, data] of context.snapshots) {
          queryClient.setQueryData(queryKey, data)
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
