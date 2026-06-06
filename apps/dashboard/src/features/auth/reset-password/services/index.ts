import api from '@/lib/axios'

export interface ResetPasswordPayload {
  token: string
  password: string
}

export const resetPassword = async (payload: ResetPasswordPayload) => {
  await api.post('/users/reset-password', payload)
}
