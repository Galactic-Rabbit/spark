import { ProfilePage } from '@pages/profile'
import { PostErrorModal, PostModal } from '@widgets/post-modal'
import { getPostById } from '@entities/post'
import { CreatePostModal } from '@features/post-create'
import { EditPostModal } from '@features/post-edit'
import { DeletePostModal } from '@features/post-delete'

type Props = {
  searchParams: Promise<{ postId?: number; action?: string }>
}

export default async function Profile({ searchParams }: Props) {
  const { postId, action } = await searchParams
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
      {error && <PostErrorModal open error={error} />}
    </>
  )
}

// Редактирование и удаление поста с главной не открываются. В PostModal (src/widgets/post-modal/ui/PostModal.tsx:34) меню добавляет в адрес action=edit или action=delete, но главная страница (app/page.tsx:20)
// обрабатывает только postId. Воспроизведение: открой свой пост на /, выбери Edit Post или Delete Post — адрес изменится, а останется модалка просмотра.
//вынести в модалконтроллер общую логику по определнию какая модалка открыта

// При закрытии ошибки в URL остаётся action. Общий хук (src/shared/lib/usePostModalNavigation.ts:20) для closePostModal удаляет лишь postId. Воспроизведение: открой /profile/491?postId=несуществующий&action=edit,
//   закрой сообщение об ошибке — останется /profile/491?action=edit. Сейчас страница выглядит обычной, но адрес хранит устаревшее действие.

// Ссылка «Copy post link» всё ещё ведёт на несуществующий /post/{id}. Это старый недочёт, но после появления открываемых по URL постов его логично закрыть в этой задаче: генератор ссылки (src/features/post-copy-link/
//   lib/copyPostLink.ts:3) не использует новый маршрут.
