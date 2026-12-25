import { ProfilePage } from '@pages/profile'
import PostModalController from '@widgets/post-modal/ui/PostModalController'

type Props = {
  searchParams: Promise<{ postId?: number; action?: string }>
}

export default async function Profile({ searchParams }: Props) {
  return (
    <>
      <ProfilePage />
      <PostModalController searchParams={searchParams} />
    </>
  )
}

// Ссылка «Copy post link» всё ещё ведёт на несуществующий /post/{id}. Это старый недочёт, но после появления открываемых по URL постов его логично закрыть в этой задаче: генератор ссылки (src/features/post-copy-link/
//   lib/copyPostLink.ts:3) не использует новый маршрут.
