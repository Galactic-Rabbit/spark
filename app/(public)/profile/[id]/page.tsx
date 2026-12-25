import { ProfilePage } from '@pages/profile'
import { PostModal } from '@widgets/post-modal'
import { getPostById } from '@entities/post'
import { CreatePostModal } from '@features/post-create'
import { EditPostModal } from '@features/post-edit'
import { DeletePostModal } from '@features/post-delete'

type Props = {
  params: Promise<{ userId: string }>
  searchParams: Promise<{ postId?: number; action?: string }>
}

export default async function Profile({ params, searchParams }: Props) {
  const { userId } = await params
  const { postId, action } = await searchParams
  console.log(action)
  const { post, error } = postId ? await getPostById(Number(postId)) : { post: null, error: null }
  const isPostOpen = Boolean(postId) && (!action || action === 'delete') && post
  const isEditOpen = Boolean(postId) && action === 'edit' && post
  const isCreateOpen = !postId && action === 'create'
  const isDeleteOpen = Boolean(postId) && action === 'delete' && post

  return (
    <>
      <ProfilePage />
      {isPostOpen && <PostModal openedPost={post} />}
      {isCreateOpen && <CreatePostModal open />}
      {isEditOpen && <EditPostModal post={post} open />}
      {isDeleteOpen && <DeletePostModal postId={post.id} open />}
    </>
  )
}
