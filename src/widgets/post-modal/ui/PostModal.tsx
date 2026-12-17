'use client'

import { Post, PostDetails } from '@entities/post'
import { useSession } from '@entities/session'
import { ModalBase } from '@shared/ui/ModalBase'
import { CommentList } from '@widgets/comment-list'
import s from './PostModal.module.css'
import { PostActions } from '@widgets/post-actions'
import { PostModalMenu } from './PostModalMenu'
import { CommentCreateForm } from '@features/comment-create'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

type Props = {
  openedPost: Post | null
}

type PostModalAction = 'edit' | 'delete' | null

export const PostModal = ({ openedPost }: Props) => {
  const [activeAction, setActiveAction] = useState<PostModalAction>(null)
  const { isAuthorized } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const closeAction = () => setActiveAction(null)

  const handleClose = () => {
    const params = new URLSearchParams(searchParams.toString())

    params.delete('postId')

    const query = params.toString()

    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  //переименовать, название тут не отражает сути
  const handleEdit = () => {
    const params = new URLSearchParams(searchParams.toString())

    params.set('action', 'edit')

    router.push(`${pathname}?${params.toString()}`, {
      scroll: false,
    })
  }

  const handleDelete = () => {
    const params = new URLSearchParams(searchParams.toString())

    params.set('action', 'delete')

    router.push(`${pathname}?${params.toString()}`, {
      scroll: false,
    })
  }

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
                onEdit={() => handleEdit()}
                onDelete={() => handleDelete()}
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
      {/*{openedPost && (*/}
      {/*  <DeletePostModal*/}
      {/*    postId={openedPost.id}*/}
      {/*    open={activeAction === 'delete'}*/}
      {/*    onClose={closeAction}*/}
      {/*    onSuccess={handleClose}*/}
      {/*  />*/}
      {/*)}*/}
    </>
  )
}
