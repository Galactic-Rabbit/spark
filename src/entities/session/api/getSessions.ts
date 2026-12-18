import { createApiError } from '@shared/api/apiError'
import { apiClient } from '@shared/api/client'
import type { components } from '@shared/api/types'

export type Session = components['schemas']['SessionViewModel']
export type SessionList = components['schemas']['GetAllUserSessionsResponseDto']

export const getSessions = async (): Promise<SessionList> => {
  const { data, error, response } = await apiClient.GET('/api/v1/sessions')
  if (!response.ok || !data?.current || !Array.isArray(data.others)) {
    throw createApiError(response.status, error)
  }

  return {
    current: data.current,
    others: data.others.filter((session) => session.deviceId !== data.current.deviceId),
  }
}
