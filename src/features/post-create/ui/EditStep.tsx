'use client'

import { useImperativeHandle, useRef } from 'react'
import type { Ref } from 'react'

import { ImageSelector } from './ImageSelector'
import { PostImageEditor } from './PostImageEditor'
import type { PostImageEditorHandle } from './PostImageEditor'

export type EditStepHandle = {
  save: () => Promise<File>
}

type EditStepProps = {
  files: File[]
  images: string[]
  activeImageIndex: number
  onImageChange: (index: number) => void
  ref?: Ref<EditStepHandle>
}

export const EditStep = ({
  files,
  images,
  activeImageIndex,
  onImageChange,
  ref,
}: EditStepProps) => {
  const editorRef = useRef<PostImageEditorHandle>(null)

  useImperativeHandle(ref, () => ({
    save: async () => {
      if (!editorRef.current) {
        throw new Error('Image editor is not ready')
      }

      return editorRef.current.save()
    },
  }))

  const currentImageUrl = images[activeImageIndex]
  const currentImage = files[activeImageIndex]

  if (!currentImageUrl || !currentImage) return null

  return (
    <div>
      <ImageSelector images={images} activeIndex={activeImageIndex} onChange={onImageChange} />

      <PostImageEditor
        ref={editorRef}
        key={currentImageUrl}
        image={currentImage}
        imageUrl={currentImageUrl}
      />
    </div>
  )
}
