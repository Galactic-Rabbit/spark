import type { components } from '@shared/api/types'
import { useMutation } from '@tanstack/react-query'
import { apiClient } from '@shared/api/client'
import { createApiError } from '@shared/api/apiError'

export type CreatePaymentSubscriptionDto = components['schemas']['CreateSubscriptionInputDto']
export type PaymentSessionUrl = components['schemas']['PaymentSessionUrlViewModel']

export const useCreatePaymentSubscriptionMutation = () => {
  return useMutation({
    mutationFn: async (data: CreatePaymentSubscriptionDto): Promise<PaymentSessionUrl> => {
      const {
        data: payment,
        error,
        response,
      } = await apiClient.POST('/api/v1/subscriptions', {
        body: data,
      })

      if (!response.ok) throw createApiError(response.status, error)
      if (!payment) throw createApiError(response.status, null)

      return payment
    },
  })
}
