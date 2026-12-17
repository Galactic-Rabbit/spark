import type { components } from '@shared/api/types'
import { useQuery } from '@tanstack/react-query'
import { getCurrentPaymentSubscriptions } from './getCurrentPaymentSubscriptions'

export type CurrentSubscriptions = components['schemas']['CurrentActiveSubscriptionsViewModel']

export const currentSubscriptionsKey = ['subscriptions', 'current'] as const

export const useGetCurrentPaymentSubscriptions = () =>
  useQuery({
    queryKey: currentSubscriptionsKey,
    queryFn: getCurrentPaymentSubscriptions,
    retry: false, // 404 = активной подписки нет, это не ошибка
  })
