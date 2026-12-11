import { ProfilePage } from '@pages/profile'
import { PostModal } from '@widgets/post-modal'
import { getPostById } from '@entities/post'

type Props = {
  params: Promise<{ userId: string }>
  searchParams: Promise<{ postId?: number }>
}

export default async function Profile({ params, searchParams }: Props) {
  const { userId } = await params
  const { postId } = await searchParams
  const { post, error } = postId ? await getPostById(Number(postId)) : { post: null, error: null }

  return (
    <>
      <ProfilePage />
      {postId && <PostModal openedPost={post} />}
    </>
  )
}
