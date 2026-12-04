import { apiClient } from '@shared/api/client'
import { createApiError } from '@shared/api/apiError'

// POST /users/following — toggle: и подписка, и отписка.
export const toggleFollowUserFn = async (selectedUserId: number) => {
  const { error, response } = await apiClient.POST('/api/v1/users/following', {
    body: { selectedUserId },
  })
  if (!response.ok) throw createApiError(response.status, error)
}
