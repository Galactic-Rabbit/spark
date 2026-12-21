import { Post } from '@entities/post'
import { API_BASE_URL } from '@shared/api/client'
import { createApiError, getApiErrorMessage, isApiError } from '@shared/api/apiError'

export type PostByIdResult = { post: Post; error: null } | { post: null; error: string }

export const getPostById = async (postId: number): Promise<PostByIdResult> => {
  try {
    const url = `${API_BASE_URL}/api/v1/posts/id/${postId}`
    const res = await fetch(url)
    if (!res.ok) {
      let errorBody = null
      try {
        errorBody = await res.json()
      } catch {
        // Тело ошибки отсутствует или не является JSON
      }

      throw createApiError(res.status, errorBody)
    }
    const post = (await res.json()) as Post
    return {
      post,
      error: null,
    }
  } catch (error) {
    const errorMessage = isApiError(error) ? error.message : getApiErrorMessage(503, null)
    return {
      post: null,
      error: errorMessage,
    }
  }
}
