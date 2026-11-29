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
  images: string[]
  activeImageIndex: number
  onImageChange: (index: number) => void
  onSave: (file: File, index: number) => void
  ref?: Ref<EditStepHandle>
}

export const EditStep = ({
  images,
  activeImageIndex,
  onImageChange,
  onSave,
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

  if (!currentImageUrl) return null

  return (
    <div>
      <ImageSelector images={images} activeIndex={activeImageIndex} onChange={onImageChange} />

      <PostImageEditor
        ref={editorRef}
        key={currentImageUrl}
        imageUrl={currentImageUrl}
        onSave={(file) => onSave(file, activeImageIndex)}
      />
    </div>
  )
}
