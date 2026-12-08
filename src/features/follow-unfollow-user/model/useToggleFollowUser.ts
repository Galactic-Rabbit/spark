import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { toggleFollowUserFn } from '@features/follow-unfollow-user/api/follow-unfollow-user.mutation'
import type { PublicProfileViewModel } from '@entities/user'

const profileQueryKey = (userId: number) => ['user', 'profile', String(userId)] as const

const invalidateFollowQueries = (queryClient: QueryClient, selectedUserId: number) => {
  queryClient.invalidateQueries({ queryKey: ['users', selectedUserId] })
  queryClient.invalidateQueries({ queryKey: ['users', 'following'] })
  queryClient.invalidateQueries({ queryKey: ['users', selectedUserId, 'followers'] })
  queryClient.invalidateQueries({ queryKey: profileQueryKey(selectedUserId) })
}

export const useToggleFollowUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: toggleFollowUserFn,
    onMutate: async (selectedUserId) => {
      const key = profileQueryKey(selectedUserId)
      // Отменяем активные рефетчи, чтобы они не перетёрли оптимистичное значение.
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<PublicProfileViewModel>(key)

      // Мгновенно переключаем isFollowing в кеше профиля — кнопка обновится
      // до ответа сервера (профиль и меню поста читают этот же кеш).
      queryClient.setQueryData<PublicProfileViewModel>(key, (old) =>
        old ? { ...old, isFollowing: !old.isFollowing } : old,
      )

      return { key, previous }
    },
    onError: (_error, _selectedUserId, context) => {
      // Сервер отклонил запрос — возвращаем прежнее состояние.
      if (!context) return
      queryClient.setQueryData(context.key, context.previous)
    },
    onSettled: (_data, _error, selectedUserId) =>
      invalidateFollowQueries(queryClient, selectedUserId),
  })
}

// Обратная совместимость: подписка и отписка — один и тот же toggle-запрос.
export const useFollowUser = useToggleFollowUser
export const useUnfollowUser = useToggleFollowUser
