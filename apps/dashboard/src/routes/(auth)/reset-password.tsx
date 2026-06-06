import ResetPassword from '@/features/auth/reset-password'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

const searchSchema = z.object({
  token: z.union([z.string(), z.number()]).optional(),
})

export const Route = createFileRoute('/(auth)/reset-password')({
  component: ResetPassword,
  validateSearch: (search: typeof searchSchema) => searchSchema.parse(search),
})
