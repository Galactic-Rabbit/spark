import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { toggleFollowUserFn } from '@features/follow-unfollow-user/api/follow-unfollow-user.mutation'

const invalidateFollowQueries = (queryClient: QueryClient, selectedUserId: number) => {
  queryClient.invalidateQueries({ queryKey: ['users', selectedUserId] })
  queryClient.invalidateQueries({ queryKey: ['users', 'following'] })
  queryClient.invalidateQueries({ queryKey: ['users', selectedUserId, 'followers'] })
  queryClient.invalidateQueries({ queryKey: ['user', 'profile', String(selectedUserId)] })
}

export const useToggleFollowUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: toggleFollowUserFn,
    onSuccess: (_, selectedUserId) => invalidateFollowQueries(queryClient, selectedUserId),
  })
}

// Обратная совместимость: подписка и отписка — один и тот же toggle-запрос.
export const useFollowUser = useToggleFollowUser
export const useUnfollowUser = useToggleFollowUser
