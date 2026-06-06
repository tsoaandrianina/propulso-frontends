import { z } from 'zod';

export const taskTypeSchema = z.enum([
  'phone',
  'email',
  'visit',
  'meeting',
  'document',
  'follow-up',
  'other',
]);

export const taskSchema = z.object({
  id: z.string(),
  leadId: z.string(), // Reference to the lead
  type: taskTypeSchema,
  title: z.string(), // e.g., "Appel de suivi", "Visite chantier"
  description: z.string().optional(),
  scheduledAt: z.string(), // ISO date string
  completed: z.boolean().default(false),
  completedAt: z.string().optional(), // ISO date string
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

export type Task = z.infer<typeof taskSchema>;
export type TaskType = z.infer<typeof taskTypeSchema>;

