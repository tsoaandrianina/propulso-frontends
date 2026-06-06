import api from '@/lib/axios'
import type { ResponseModel } from '@/models'
import type { Task } from '../data/schema'

export interface TaskListFilters {
  filter?: string | null
  taskType?: string | null
  priority?: string | null
  leadId?: number | null
  assignedToMe?: boolean
  boardColumnId?: number | null
}

export const fetchTasks = async (
  page: number,
  size: number,
  filters?: TaskListFilters
): Promise<ResponseModel<Task>> => {
  const response = await api.get<ResponseModel<Task>>('/tasks', {
    params: {
      page,
      size,
      filter: filters?.filter || undefined,
      taskType: filters?.taskType || undefined,
      priority: filters?.priority || undefined,
      leadId: filters?.leadId || undefined,
      assignedToMe: filters?.assignedToMe || undefined,
      boardColumnId: filters?.boardColumnId || undefined,
    },
  })

  return response.data
}

export interface TaskUpdatePayload {
  title: string
  taskType: string
  scheduledDate: string
  reminderDate?: string | null
  priority?: string | null
  assignedUserIds?: number[]
  content?: string | null
}

export const updateTask = async (
  taskId: number,
  payload: TaskUpdatePayload
): Promise<Task> => {
  const response = await api.patch<Task>(`/tasks/${taskId}`, payload)
  return response.data
}

export const deleteTask = async (taskId: number): Promise<void> => {
  await api.delete(`/tasks/${taskId}`)
}

export interface TaskCreatePayload {
  title: string
  taskType: string
  scheduledDate: string
  reminderDate?: string | null
  priority?: string | null
  assignedUserIds?: number[]
  content?: string | null
  boardColumnId?: number | null
}

export const createTask = async (payload: TaskCreatePayload): Promise<Task> => {
  const response = await api.post<Task>('/tasks', payload)
  return response.data
}
