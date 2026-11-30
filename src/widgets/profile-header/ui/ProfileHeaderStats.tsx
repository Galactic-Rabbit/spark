import s from './ProfileHeaderStats.module.css'

type Props = {
  following: number
  followers: number
  publications: number
}

export const ProfileHeaderStats = ({ following, followers, publications }: Props) => {
  const stats = [
    { label: 'Following', value: following },
    { label: 'Followers', value: followers },
    { label: 'Publications', value: publications },
  ]

  return (
    <div className={s.stats}>
      {stats.map(({ label, value }) => (
        <div key={label} className={s.statItem}>
          <span className={s.statValue}>{value}</span>
          <span className={s.statLabel}>{label}</span>
        </div>
      ))}
    </div>
  )
}
