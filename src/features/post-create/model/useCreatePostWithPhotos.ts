import { useRef, useState } from 'react'

import { useCreatePostMutation } from '../api/useCreatePost.mutation'
import { useUploadPostImagesMutation } from '../api/useUploadPostImages.mutation'

type CreatePostWithPhotosPayload = {
  description: string
  files: File[]
}

export const useCreatePostWithPhotos = () => {
  const uploadImages = useUploadPostImagesMutation()
  const createPost = useCreatePostMutation()

  const [isPending, setIsPending] = useState(false)
  const isPendingRef = useRef(false)

  const createPostWithPhotos = async ({ description, files }: CreatePostWithPhotosPayload) => {
    if (isPendingRef.current) {
      throw new Error('Publication is already in progress')
    }

    isPendingRef.current = true
    setIsPending(true)

    try {
      const uploadedData = await uploadImages.mutateAsync(files)

      if (!uploadedData) {
        throw new Error('Failed to upload images')
      }

      const childrenMetadata = uploadedData.images.map((image) => ({
        uploadId: image.uploadId,
      }))

      await createPost.mutateAsync({
        description,
        childrenMetadata,
      })
    } finally {
      isPendingRef.current = false
      setIsPending(false)
    }
  }

  return {
    createPostWithPhotos,
    isPending,
    isError: uploadImages.isError || createPost.isError,
    error: uploadImages.error || createPost.error,
  }
}
