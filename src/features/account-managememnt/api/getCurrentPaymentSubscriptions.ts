import { apiClient } from '@shared/api/client'
import { createApiError } from '@shared/api/apiError'

export const getCurrentPaymentSubscriptions = async () => {
  const { data, error, response } = await apiClient.GET(
    '/api/v1/subscriptions/current-payment-subscriptions',
  )

  if (!response.ok) throw createApiError(response.status, error)
  if (!data) throw createApiError(response.status, null)

  return data
}
