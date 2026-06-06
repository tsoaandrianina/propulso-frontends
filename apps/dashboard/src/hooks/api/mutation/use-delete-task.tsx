import { deleteTask } from '@/features/tasks/services'
import { useMutation, useQueryClient } from '@tanstack/react-query'

type DeleteTaskVariables = {
  taskId: number
  leadId?: number | null
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, DeleteTaskVariables>({
    mutationFn: ({ taskId }) => deleteTask(taskId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      if (variables.leadId != null) {
        queryClient.invalidateQueries({ queryKey: ['lead', variables.leadId] })
      }
    },
  })
}
