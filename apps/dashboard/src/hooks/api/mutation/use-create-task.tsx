import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, type TaskCreatePayload } from '@/features/tasks/services';
import type { Task } from '@/features/tasks/data/schema';

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation<Task, Error, TaskCreatePayload>({
    mutationFn: (payload) => createTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks-infinite'] });
    },
  });
}
