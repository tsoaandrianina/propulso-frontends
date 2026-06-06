import { updateTask, type TaskUpdatePayload } from '@/features/tasks/services'
import type { Task } from '@/features/tasks/data/schema'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type UpdateTaskVariables = {
  taskId: number
  payload: TaskUpdatePayload
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation<Task, Error, UpdateTaskVariables>({
    mutationFn: ({ taskId, payload }) => updateTask(taskId, payload),
    onSuccess: (updatedTask) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      if (updatedTask.leadId != null) {
        queryClient.invalidateQueries({ queryKey: ['lead', updatedTask.leadId] })
      }
    },
  })
}
