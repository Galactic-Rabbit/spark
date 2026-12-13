import { useQuery } from '@tanstack/react-query'
import { getCurrentPaymentSubscriptions } from './getCurrentPaymentSubscriptions'

export const useGetCurrentPaymentSubscriptions = () =>
  useQuery({
    queryKey: ['subscriptions', 'current'],
    queryFn: getCurrentPaymentSubscriptions,
    retry: false, // 404 = активной подписки нет, это не ошибка
  })
