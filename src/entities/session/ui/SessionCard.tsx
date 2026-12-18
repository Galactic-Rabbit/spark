import type { ReactNode } from 'react'
import { formatDate } from '@shared/lib/formatDate'
import type { Session } from '../api/getSessions'
import { getSessionDisplayInfo } from '../lib/getSessionDisplayInfo'
import s from './SessionCard.module.css'

type Props = {
  session: Session
  isCurrent?: boolean
  action?: ReactNode
}

export const SessionCard = ({ session, isCurrent = false, action }: Props) => {
  const { name, Icon } = getSessionDisplayInfo(session, isCurrent)

  return (
    <article className={s.card}>
      <Icon className={s.icon} aria-hidden="true" />
      <div className={s.details}>
        <h3 className="text-bold">{name}</h3>
        <p className="text-regular-sm">IP: {session.ip || '—'}</p>
        {!isCurrent && <p className="text-small">Last visit: {formatDate(session.lastActive)}</p>}
      </div>
      {!isCurrent && action}
    </article>
  )
}
