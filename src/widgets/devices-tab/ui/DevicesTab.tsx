'use client'

import { useIsMutating, useQueryClient } from '@tanstack/react-query'
import { SessionCard, sessionsKey, useGetSessions, useSession } from '@entities/session'
import { useTerminateSessionMutation } from '@features/session-terminate'
import { useTerminateAllSessionsMutation } from '@features/session-terminate-all'
import { Button } from '@shared/ui/Button'
import { FormError } from '@shared/ui/FormError'
import { LogOut } from '@shared/ui/icons'
import s from './DevicesTab.module.css'

export const DevicesTab = () => {
  const { status, user } = useSession()

  if (status === 'loading') return <p role="status">Loading...</p>
  if (status === 'guest' || !user) return <FormError error="Please log in to view your devices." />

  return <DevicesList key={user.userId} userId={user.userId} />
}

const DevicesList = ({ userId }: { userId: number }) => {
  const queryClient = useQueryClient()
  const mutations = { mutationKey: sessionsKey(userId) }
  const isPending = useIsMutating(mutations) > 0
  const { data, error, isPaused } = useGetSessions(userId)
  const terminate = useTerminateSessionMutation(userId)
  const terminateAll = useTerminateAllSessionsMutation(userId)

  if (!data) {
    if (error) return <FormError error={error.message} />
    if (isPaused) return <FormError error="No internet connection." />
    return <p role="status">Loading...</p>
  }

  const { current, others } = data
  const isOffline = isPaused || terminate.isPaused || terminateAll.isPaused
  const mutationError = terminate.error || terminateAll.error

  // Проверяем кеш синхронно: второй клик возможен до обновления disabled.
  const handleTerminate = (deviceId: number) => {
    if (queryClient.isMutating(mutations) || deviceId === current.deviceId) return
    terminateAll.reset()
    terminate.mutate(deviceId)
  }

  const handleTerminateAll = () => {
    if (queryClient.isMutating(mutations) || !others.length) return
    terminate.reset()
    terminateAll.mutate()
  }

  return (
    <div aria-busy={isPending}>
      <section>
        <h2 className={`text-h3 ${s.currentTitle}`}>Current device</h2>
        <SessionCard session={current} isCurrent />
        <div className={s.actions}>
          {others.length > 0 && (
            <Button variant="outline" onClick={handleTerminateAll} disabled={isPending}>
              Terminate all other session
            </Button>
          )}
        </div>
      </section>

      <section className={s.active}>
        <h2 className={`text-h3 ${s.activeTitle}`}>Active sessions</h2>
        {isOffline && <FormError error="No internet connection." />}
        {error && <FormError error={`Could not refresh sessions. ${error.message}`} />}
        {mutationError && <FormError error={mutationError.message} />}
        {others.length > 0 ? (
          <ul className={s.list}>
            {others.map((session) => (
              <li key={session.deviceId}>
                <SessionCard
                  session={session}
                  action={
                    <Button
                      variant="textButton"
                      className={s.logout}
                      disabled={isPending}
                      onClick={() => handleTerminate(session.deviceId)}
                    >
                      <LogOut width={24} height={24} aria-hidden="true" />
                      Log Out
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          !error &&
          !isOffline && (
            <p className={`text-h1 ${s.empty}`} role="status">
              You have not yet logged in from other devices
            </p>
          )
        )}
      </section>
    </div>
  )
}
