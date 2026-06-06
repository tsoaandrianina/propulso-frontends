import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react'

export const taskTypes = [
  {
    label: 'Appel',
    value: 'Appel' as const,
  },
  {
    label: 'E-mail',
    value: 'E-mail' as const,
  },
  {
    label: 'À faire',
    value: 'À faire' as const,
  },
]

export const priorities = [
  {
    label: 'Faible',
    value: 'Faible' as const,
    icon: ArrowDown,
  },
  {
    label: 'Moyen',
    value: 'Moyen' as const,
    icon: ArrowRight,
  },
  {
    label: 'Élevé',
    value: 'Élevé' as const,
    icon: ArrowUp,
  },
]
