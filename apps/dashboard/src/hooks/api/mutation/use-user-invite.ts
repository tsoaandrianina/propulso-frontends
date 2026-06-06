import { inviteUser } from '@/features/users/services'
import type { InviteUserPayload } from '@/features/users/data/schema'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export const useInviteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InviteUserPayload) => inviteUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['users-infinite'] })
    },
  })
}
