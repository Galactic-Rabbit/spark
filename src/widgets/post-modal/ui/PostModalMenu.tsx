import s from './PostModalMenu.module.css'
import { MoreHorizontal } from '@shared/ui/icons'
import { DropdownMenuCustom, DropdownMenuItem } from '@shared/ui/DropdownMenuCustom'
import { FollowUnfollowUserButton } from '@features/follow-unfollow-user'
import { CopyPostLinkMenuItem } from '@features/post-copy-link'
import { useSession } from '@entities/session'
import { useGetProfile } from '@entities/user'
import { Post } from '@entities/post'

type Props = {
  openedPost: Post
  onEdit: () => void
  onDelete: () => void
}

export const PostModalMenu = ({ openedPost, onEdit, onDelete }: Props) => {
  const { user, isAuthorized } = useSession()

  const isOwnPost = Boolean(openedPost && user?.userId === openedPost.ownerId)
  const ownerId = openedPost?.ownerId
  const { data: ownerProfile } = useGetProfile(
    ownerId ? String(ownerId) : undefined,
    Boolean(openedPost && !isOwnPost && isAuthorized),
  )

  const isFollowing = Boolean(
    ownerProfile && 'isFollowing' in ownerProfile && ownerProfile.isFollowing,
  )

  if (!isAuthorized) return null

  return (
    <DropdownMenuCustom
      ariaLabel="Open menu"
      trigger={<MoreHorizontal width={24} height={24} className={s.iconMenu} />}
    >
      {isOwnPost ? (
        <>
          <DropdownMenuItem onSelect={() => onDelete()}>Delete Post</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onEdit()}>Edit Post</DropdownMenuItem>
        </>
      ) : (
        <>
          <FollowUnfollowUserButton
            userId={openedPost.ownerId}
            isFollowing={isFollowing}
            asMenuItem
          />
          <CopyPostLinkMenuItem userId={openedPost.ownerId} postId={openedPost.id} />
        </>
      )}
    </DropdownMenuCustom>
  )
}
