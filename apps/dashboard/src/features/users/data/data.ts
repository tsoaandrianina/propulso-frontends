import { IconCash, IconShield, IconUsersGroup } from '@tabler/icons-react'

export const userTypes = [
  {
    label: 'Admin',
    value: 'ADMIN',
    icon: IconShield,
  },
  {
    label: 'Manager',
    value: 'MANAGER',
    icon: IconUsersGroup,
  },
  {
    label: 'Sales',
    value: 'SALES',
    icon: IconCash,
  },
] as const
