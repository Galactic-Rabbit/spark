import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sessionsKey, type SessionList } from '@entities/session'
import { createApiError } from '@shared/api/apiError'
import { apiClient } from '@shared/api/client'

export const useTerminateAllSessionsMutation = (userId: number) => {
  const queryClient = useQueryClient()
  const queryKey = sessionsKey(userId)

  return useMutation({
    mutationKey: queryKey,
    mutationFn: async () => {
      const { error, response } = await apiClient.DELETE('/api/v1/sessions/terminate-all')
      if (!response.ok) throw createApiError(response.status, error)
    },
    onSuccess: async () => {
      queryClient.setQueryData<SessionList>(queryKey, (data) => data && { ...data, others: [] })
      await queryClient.invalidateQueries({ queryKey })
    },
  })
}
