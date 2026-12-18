import { useQuery } from '@tanstack/react-query'
import { sessionsKey } from '../model/sessionKeys'
import { getSessions } from './getSessions'

export const useGetSessions = (userId: number) =>
  useQuery({
    queryKey: sessionsKey(userId),
    queryFn: getSessions,
  })
