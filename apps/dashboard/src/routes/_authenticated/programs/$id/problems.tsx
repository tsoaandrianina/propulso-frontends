import { createFileRoute } from '@tanstack/react-router'
import ProgramProblems from '@/features/programs/problems'
import { paramsSchema } from '.'

export const Route = createFileRoute('/_authenticated/programs/$id/problems')({
  component: ProgramProblems,
  parseParams: (rawParams) => paramsSchema.parse(rawParams),
})
