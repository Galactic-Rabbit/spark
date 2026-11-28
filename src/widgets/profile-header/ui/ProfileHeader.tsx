'use client'

import type { PublicProfileViewModel } from '@entities/user'
import { ProfileViewModel, UserAvatar } from '@entities/user'
import s from './ProfileHeader.module.css'
import { ProfileHeaderActions } from './ProfileHeaderActions'
import { ProfileHeaderStats } from './ProfileHeaderStats'

type ProfileHeaderProps = {
  user: ProfileViewModel | PublicProfileViewModel
  isOwnProfile: boolean
  isAuthorized: boolean
}

export const ProfileHeader = ({ user, isOwnProfile, isAuthorized }: ProfileHeaderProps) => {
  const avatarUrl = user.avatars?.[0]?.url || ''

  const userMetadata = 'userMetadata' in user ? user.userMetadata : undefined

  const hasPaymentSubscription =
    'hasPaymentSubscription' in user ? user.hasPaymentSubscription : false

  return (
    <div className={s.header}>
      <div className={s.avatarWrapper}>
        <UserAvatar avatar={avatarUrl} userName={user.userName} size="big" />
      </div>

      <div className={s.info}>
        <div className={s.topRow}>
          <div className={s.usernameWrapper}>
            <h1 className={s.username}>{user.userName}</h1>
            {hasPaymentSubscription && <span className={s.paidBadge}>⭐</span>}
          </div>
          {isAuthorized && <ProfileHeaderActions isOwnProfile={isOwnProfile} user={user} />}
        </div>

        {userMetadata && <ProfileHeaderStats {...userMetadata} />}

        {user.aboutMe && <p className={s.aboutMe}>{user.aboutMe}</p>}
      </div>
    </div>
  )
}
