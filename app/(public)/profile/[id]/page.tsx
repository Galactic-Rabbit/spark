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
