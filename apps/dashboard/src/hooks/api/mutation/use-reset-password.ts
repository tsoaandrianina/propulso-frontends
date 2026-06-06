import {
  resetPassword,
  type ResetPasswordPayload,
} from '@/features/auth/reset-password/services'
import { useMutation } from '@tanstack/react-query'

export const useResetPassword = () => {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPassword(payload),
  })
}
