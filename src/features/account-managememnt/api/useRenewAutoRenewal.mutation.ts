import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@shared/api/client'
import { createApiError } from '@shared/api/apiError'
import {
  currentSubscriptionsKey,
  type CurrentSubscriptions,
} from './useGetCurrentPaymentSubscriptions.query'

export const useRenewAutoRenewalMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { error, response } = await apiClient.POST('/api/v1/subscriptions/renew-auto-renewal')

      if (!response.ok) throw createApiError(response.status, error)
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: currentSubscriptionsKey })
      const previous = queryClient.getQueryData<CurrentSubscriptions>(currentSubscriptionsKey)

      if (previous) {
        const data = previous.data.map((subscription, index) =>
          index === previous.data.length - 1
            ? { ...subscription, autoRenewal: true }
            : subscription,
        )

        queryClient.setQueryData<CurrentSubscriptions>(currentSubscriptionsKey, {
          ...previous,
          data,
          hasAutoRenewal: true,
        })
      }

      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(currentSubscriptionsKey, context.previous)
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: currentSubscriptionsKey })
    },
  })
}
