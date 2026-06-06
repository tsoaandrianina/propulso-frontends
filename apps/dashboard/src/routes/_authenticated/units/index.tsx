import Apartments from '@/features/apartments'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

export const Route = createFileRoute('/_authenticated/units/')({
  validateSearch: z
    .object({
      program: z.coerce.number().optional(),
      search: z.string().optional(),
    })
    .strip(),
  component: Apartments,
})