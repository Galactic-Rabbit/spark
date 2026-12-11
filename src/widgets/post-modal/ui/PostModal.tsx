'use client'

import { Post, PostDetails } from '@entities/post'
import { useSession } from '@entities/session'
import { DeletePostModal } from '@features/post-delete'
import { EditPostModal } from '@features/post-edit'
import { ModalBase } from '@shared/ui/ModalBase'
import { CommentList } from '@widgets/comment-list'
import s from './PostModal.module.css'
import { useState } from 'react'
import { PostActions } from '@widgets/post-actions'
import { PostModalMenu } from './PostModalMenu'
import { CommentCreateForm } from '@features/comment-create'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

type Props = {
  onClose?: () => void
  openedPost: Post | null
}

type PostModalAction = 'edit' | 'delete' | null

export const PostModal = ({ onClose, openedPost }: Props) => {
  const [activeAction, setActiveAction] = useState<PostModalAction>(null)
  const { isAuthorized } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const closeAction = () => setActiveAction(null)

  const handleClose = () => {
    closeAction()
    const params = new URLSearchParams(searchParams.toString())

    params.delete('postId')

    const query = params.toString()

    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  // const handleClose = () => {
  //   closeAction()
  //   onClose && onClose()
  // }

  return (
    <>
      <ModalBase
        open={openedPost !== undefined}
        onOpenChange={(open) => !open && handleClose()}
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
                onEdit={() => setActiveAction('edit')}
                onDelete={() => setActiveAction('delete')}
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
      {openedPost && (
        <EditPostModal
          open={activeAction === 'edit'}
          post={openedPost}
          onOpenChange={closeAction}
        />
      )}
      {openedPost && (
        <DeletePostModal
          postId={openedPost.id}
          open={activeAction === 'delete'}
          onClose={closeAction}
          onSuccess={handleClose}
        />
      )}
    </>
  )
}
