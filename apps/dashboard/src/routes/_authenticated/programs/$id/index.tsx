import { createFileRoute } from '@tanstack/react-router'
import ProgramDetails from '@/features/programs/details'
import { z } from 'zod'

export const paramsSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export const Route = createFileRoute('/_authenticated/programs/$id/')({
  component: ProgramDetails,
  parseParams: (rawParams) => paramsSchema.parse(rawParams),
})
