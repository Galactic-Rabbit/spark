import { ProfilePage } from '@pages/profile'
import { PostModal } from '@widgets/post-modal'
import { getPostById } from '@entities/post'
import { CreatePostModal } from '@features/post-create'

type Props = {
  params: Promise<{ userId: string }>
  searchParams: Promise<{ postId?: number; action?: string }>
}

export default async function Profile({ params, searchParams }: Props) {
  const { userId } = await params
  const { postId, action } = await searchParams
  console.log(action)
  const { post, error } = postId ? await getPostById(Number(postId)) : { post: null, error: null }

  return (
    <>
      <ProfilePage />
      {postId && <PostModal openedPost={post} />}
      {action === 'create' && <CreatePostModal open={!!(action === 'create')} />}
    </>
  )
}
