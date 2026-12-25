import { usePathname, useRouter, useSearchParams } from 'next/navigation'

type Action = 'closePostModal' | 'openEditModal' | 'openDeleteModal' | 'closeActionModal'

export const usePostModalNavigation = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const navigation = (action: Action) => {
    const params = new URLSearchParams(searchParams.toString())
    let method: 'push' | 'replace' | undefined

    if (action === 'closePostModal' || action === 'closeActionModal') {
      if (action === 'closePostModal') {
        params.delete('postId')
        params.delete('action')
      }

      if (action === 'closeActionModal') {
        params.delete('action')
      }

      method = 'replace'
    } else if (action === 'openEditModal' || action === 'openDeleteModal') {
      //открытие модалки редактирования
      if (action === 'openEditModal') {
        params.set('action', 'edit')
      }
      //открытие модалки удаления
      if (action === 'openDeleteModal') {
        params.set('action', 'delete')
      }

      method = 'push'
    }

    if (!method) return
    const query = params.toString()
    const url = query ? `${pathname}?${query}` : pathname

    router[method](url, { scroll: false })
  }
  return navigation
}
