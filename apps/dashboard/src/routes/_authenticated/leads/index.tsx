import LeadsKanban from '@/features/leads/kanban'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

export const Route = createFileRoute('/_authenticated/leads/')({
  validateSearch: z
    .object({
      leadId: z.coerce.number().optional(),
    })
    .strip(),
  component: LeadsRoute,
})

function LeadsRoute() {
  const { leadId } = Route.useSearch()
  return <LeadsKanban leadIdFromUrl={leadId} />
}