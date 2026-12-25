import { getPostById } from '@entities/post'
import { PostModal } from './PostModal'
import { PostErrorModal } from './PostErrorModal'
import { CreatePostModal } from '@features/post-create'
import { EditPostModal } from '@features/post-edit'
import { DeletePostModal } from '@features/post-delete'

type Props = {
  searchParams: Promise<{ postId?: number; action?: string }>
}

export default async function PostModalController({ searchParams }: Props) {
  const { postId, action } = await searchParams
  const { post, error } = postId ? await getPostById(Number(postId)) : { post: null, error: null }
  const isPostOpen = Boolean(postId) && (!action || action === 'delete') && post
  const isEditOpen = Boolean(postId) && action === 'edit' && post
  const isCreateOpen = !postId && action === 'create'
  const isDeleteOpen = Boolean(postId) && action === 'delete' && post
  return (
    <>
      {isPostOpen && <PostModal openedPost={post} />}
      {isCreateOpen && <CreatePostModal open />}
      {isEditOpen && <EditPostModal post={post} open />}
      {isDeleteOpen && <DeletePostModal postId={post.id} open />}
      {error && <PostErrorModal open error={error} />}
    </>
  )
}
