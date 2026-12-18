import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sessionsKey, type SessionList } from '@entities/session'
import { createApiError } from '@shared/api/apiError'
import { apiClient } from '@shared/api/client'

export const useTerminateSessionMutation = (userId: number) => {
  const queryClient = useQueryClient()
  const queryKey = sessionsKey(userId)

  return useMutation({
    mutationKey: queryKey,
    mutationFn: async (deviceId: number) => {
      const sessions = queryClient.getQueryData<SessionList>(queryKey)
      if (!sessions?.others.some((session) => session.deviceId === deviceId)) {
        throw new Error('This session is no longer available.')
      }

      const { error, response } = await apiClient.DELETE('/api/v1/sessions/{deviceId}', {
        params: { path: { deviceId } },
      })
      if (!response.ok) throw createApiError(response.status, error)
    },
    onSuccess: async (_, deviceId) => {
      queryClient.setQueryData<SessionList>(
        queryKey,
        (data) =>
          data && {
            ...data,
            others: data.others.filter((session) => session.deviceId !== deviceId),
          },
      )
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}
