'use client'

import { Post, PostDetails } from '@entities/post'
import { useSession } from '@entities/session'
import { ModalBase } from '@shared/ui/ModalBase'
import { CommentList } from '@widgets/comment-list'
import s from './PostModal.module.css'
import { PostActions } from '@widgets/post-actions'
import { PostModalMenu } from './PostModalMenu'
import { CommentCreateForm } from '@features/comment-create'
import { usePostModalNavigation } from '@shared/lib/usePostModalNavigation'

type Props = {
  openedPost: Post | null
}

export const PostModal = ({ openedPost }: Props) => {
  const { isAuthorized } = useSession()
  const navigate = usePostModalNavigation()

  return (
    <>
      <ModalBase
        open={openedPost !== null}
        onOpenChange={(open) => !open && navigate('closePostModal')}
        srTitle="Post"
        withOutsideClose
        className={`${s.modal} ${!isAuthorized ? s.guestModal : ''}`}
      >
        {openedPost && (
          <PostDetails
            post={openedPost}
            postMenu={
              <PostModalMenu
                openedPost={openedPost}
                onEdit={() => navigate('openEditModal')}
                onDelete={() => navigate('openDeleteModal')}
              />
            }
            comments={<CommentList />}
            postActions={
              isAuthorized && (
                <PostActions
                  isLiked={openedPost.isLiked}
                  postId={openedPost.id}
                  variant="no-message"
                />
              )
            }
            message={isAuthorized && <CommentCreateForm />}
          />
        )}
      </ModalBase>
    </>
  )
}
