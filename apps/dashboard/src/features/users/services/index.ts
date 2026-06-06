import api from '@/lib/axios'

import {
  type InviteUserPayload,
  type InviteUserResponse,
  type UserRole,
  type UsersResponse,
  usersResponseSchema,
} from '@/features/users/data/schema'

export const inviteUser = async (
  payload: InviteUserPayload
): Promise<InviteUserResponse> => {
  const response = await api.post('/users/invite', payload)
  return response.data
}

export interface UsersQueryFilters {
  search?: string
  role?: UserRole
}

const buildUsersParams = (
  page: number,
  size: number,
  filters: UsersQueryFilters
) => {
  const params = {
    page,
    size,
    filter: filters.search,
    role: filters.role,
  }

  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      return value !== null && value !== undefined && value !== ''
    })
  )
}

export const fetchUsers = async (
  page: number,
  size: number,
  filters: UsersQueryFilters = {}
): Promise<UsersResponse> => {
  const response = await api.get('/users', {
    params: buildUsersParams(page, size, filters),
  })
  return usersResponseSchema.parse(response.data)
}
