import s from './ProfileHeaderActions.module.css'
import { Button } from '@shared/ui/Button'
import { FollowUnfollowUserButton } from '@features/follow-unfollow-user'
import { ProfileViewModel, type PublicProfileViewModel } from '@entities/user'

type Props = {
  isOwnProfile: boolean
  user: ProfileViewModel | PublicProfileViewModel
}

export const ProfileHeaderActions = ({ isOwnProfile, user }: Props) => {
  const isFollowing = 'isFollowing' in user ? user.isFollowing : false

  return isOwnProfile ? (
    <Button variant="secondary" className={s.actionButton}>
      Profile Settings
    </Button>
  ) : (
    <div className={s.actions}>
      {user.id != null && (
        <FollowUnfollowUserButton
          userId={user.id}
          isFollowing={Boolean(isFollowing)}
          className={s.actionButton}
        />
      )}
      <Button variant="secondary" className={s.actionButton}>
        Send Message
      </Button>
    </div>
  )
}
