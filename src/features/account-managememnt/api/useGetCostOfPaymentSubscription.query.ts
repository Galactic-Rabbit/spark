import { useQuery } from '@tanstack/react-query'
import { getCostOfPaymentSubscription } from './getCostOfPaymentSubscription'

export const useGetCostOfPaymentSubscription = () =>
  useQuery({
    queryKey: ['subscriptions', 'cost'],
    queryFn: getCostOfPaymentSubscription,
    staleTime: 5 * 60 * 1000,
  })
