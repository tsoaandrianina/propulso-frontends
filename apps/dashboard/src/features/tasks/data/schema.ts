import { z } from 'zod'

export const taskSchema = z.object({
  id: z.number(),
  leadId: z.number().nullable().optional(),
  title: z.string(),
  taskType: z.string().nullable().optional(),
  scheduledDate: z.string().nullable().optional(),
  reminderDate: z.string().nullable().optional(),
  priority: z.string().nullable().optional(),
  assignedUsers: z
    .array(
      z.object({
        id: z.number(),
        firstName: z.string(),
        lastName: z.string().nullable().optional(),
        email: z.string(),
        role: z.string(),
      })
    )
    .optional(),
  noteId: z.number().nullable().optional(),
  content: z.string().nullable().optional(),
  createdBy: z
    .object({
      id: z.number(),
      firstName: z.string(),
      lastName: z.string().nullable().optional(),
      email: z.string(),
      role: z.string(),
    })
    .nullable()
    .optional(),
  updatedBy: z
    .object({
      id: z.number(),
      firstName: z.string(),
      lastName: z.string().nullable().optional(),
      email: z.string(),
      role: z.string(),
    })
    .nullable()
    .optional(),
  boardColumnId: z.number().nullable().optional(),
  createdAt: z.string().nullable().optional(),
  updatedAt: z.string().nullable().optional(),
})

export type Task = z.infer<typeof taskSchema>

export const taskBoardColumnSchema = z.object({
  id: z.number(),
  name: z.string(),
  position: z.number(),
})

export type TaskBoardColumn = z.infer<typeof taskBoardColumnSchema>

