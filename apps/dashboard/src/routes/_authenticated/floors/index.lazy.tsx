import Floors from '@/features/floors'
import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/_authenticated/floors/')({
  component: Floors,
})