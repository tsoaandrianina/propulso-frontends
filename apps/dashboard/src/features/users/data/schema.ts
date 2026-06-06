import { z } from 'zod'

export const userRoleSchema = z.union([
  z.literal('ADMIN'),
  z.literal('MANAGER'),
  z.literal('SALES'),
  z.literal('CUSTOMER'),
])
export type UserRole = z.infer<typeof userRoleSchema>

const userSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string().nullable(),
  email: z.string(),
  role: userRoleSchema,
})
export type User = z.infer<typeof userSchema>

export const userListSchema = z.array(userSchema)

export const usersResponseSchema = z.object({
  data: userListSchema,
  total: z.number(),
  page: z.number(),
  size: z.number(),
})
export type UsersResponse = z.infer<typeof usersResponseSchema>

export const inviteUserRoleSchema = z.union([
  z.literal('MANAGER'),
  z.literal('SALES'),
])
export type InviteUserRole = z.infer<typeof inviteUserRoleSchema>

export const inviteUserPayloadSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  role: inviteUserRoleSchema.optional(),
})
export type InviteUserPayload = z.infer<typeof inviteUserPayloadSchema>

export const inviteUserResponseSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
})
export type InviteUserResponse = z.infer<typeof inviteUserResponseSchema>
