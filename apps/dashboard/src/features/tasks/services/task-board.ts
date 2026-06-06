import api from '@/lib/axios'
import type { TaskBoardColumn } from '../data/schema'

export const fetchTaskBoardColumns = async (): Promise<TaskBoardColumn[]> => {
  const response = await api.get<TaskBoardColumn[]>('/task-board/columns')
  return response.data
}

export const createTaskBoardColumn = async (payload: {
  name: string
}): Promise<TaskBoardColumn> => {
  const response = await api.post<TaskBoardColumn>('/task-board/columns', payload)
  return response.data
}

export const updateTaskBoardColumn = async (
  columnId: number,
  payload: { name?: string }
): Promise<TaskBoardColumn> => {
  const response = await api.patch<TaskBoardColumn>(
    `/task-board/columns/${columnId}`,
    payload
  )
  return response.data
}

export const deleteTaskBoardColumn = async (columnId: number): Promise<void> => {
  await api.delete(`/task-board/columns/${columnId}`)
}

export const reorderTaskBoardColumns = async (columnIds: number[]): Promise<void> => {
  await api.put('/task-board/columns/reorder', { columnIds })
}

export const moveTaskToColumn = async (
  taskId: number,
  payload: { boardColumnId: number | null; position: number }
): Promise<void> => {
  await api.patch(`/task-board/tasks/${taskId}/move`, payload)
}
