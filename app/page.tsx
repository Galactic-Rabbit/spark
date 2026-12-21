import { MainPage } from '@pages/main'
import { getLatestPosts } from '../src/entities/post/api/getLatestPosts.server'
import { getPostById } from '@entities/post'
import { PostErrorModal, PostModal } from '@widgets/post-modal'

/*
  Главная — публичная страница: рендерится на сервере (SSG/ISR).
  revalidate = 60 → раз в минуту страница пересобирается в фоне с новыми постами.
  getLatestPosts импортируем напрямую из модуля (не через barrel @entities/post),
  чтобы серверный fetch случайно не попадал в клиентские бандлы.
*/
export const revalidate = 60

type Props = {
  searchParams: Promise<{ postId?: number }>
}

export default async function Page({ searchParams }: Props) {
  const { posts, totalUsers, error } = await getLatestPosts(4)
  const { postId } = await searchParams
  const { post, error: errorGetPost } = postId
    ? await getPostById(Number(postId))
    : { post: null, error: null }
  const isPostOpen = Boolean(postId) && post

  return (
    <>
      <MainPage initialPosts={posts} totalUsers={totalUsers} serverError={error} />
      {isPostOpen && <PostModal openedPost={post} />}
      {errorGetPost && <PostErrorModal open error={errorGetPost} />}
    </>
  )
}
