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

type Props = {
  openedPost: Post | null
}

export const PostModal = ({ openedPost }: Props) => {
  const { isAuthorized } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const closePostModal = () => {
    const params = new URLSearchParams(searchParams.toString())

    params.delete('postId')

    const query = params.toString()

    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const openEditModal = () => {
    const params = new URLSearchParams(searchParams.toString())

    params.set('action', 'edit')

    router.push(`${pathname}?${params.toString()}`, {
      scroll: false,
    })
  }

  const openDeleteModal = () => {
    const params = new URLSearchParams(searchParams.toString())

    params.set('action', 'delete')

    router.push(`${pathname}?${params.toString()}`, {
      scroll: false,
    })
  }

  return (
    <>
      <ModalBase
        open={openedPost !== null}
        onOpenChange={(open) => !open && closePostModal()}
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
                onEdit={openEditModal}
                onDelete={openDeleteModal}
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
