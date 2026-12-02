'use client'

import { useImperativeHandle, useRef } from 'react'
import type { Ref } from 'react'
import type { getCurrentImgDataFunction } from 'react-filerobot-image-editor'
import dynamic from 'next/dynamic'

import s from './PostImageEditor.module.css'

const FilerobotImageEditor = dynamic(() => import('react-filerobot-image-editor'), { ssr: false })

const editorTheme = {
  palette: {
    'bg-primary': '#333333',
    'bg-secondary': '#333333',
    'bg-stateless': '#333333',
    'bg-active': 'var(--primary-500)',
    'bg-hover': 'var(--primary-500)',
    'bg-primary-active': '#397DF6',
    'bg-primary-hover': '#444444',

    'txt-primary': 'var(--light-100)',
    'icon-primary': 'var(--light-100)',

    'accent-primary': '#397DF6',
    'accent-primary-active': '#2F68CC',

    'icons-primary': '#FFFFFF',
    'icons-secondary': '#8D9094',

    'borders-primary': '#4C4C4C',
    'borders-secondary': '#333333',
    'borders-strong': '#666666',

    'light-shadow': 'rgba(0, 0, 0, 0.2)',
    'medium-shadow': 'rgba(0, 0, 0, 0.4)',

    warning: '#FF8099',
  },
  typography: {
    fontFamily: 'Inter, Arial, sans-serif',
  },
}

export type PostImageEditorHandle = {
  save: () => Promise<File>
}

type PostImageEditorProps = {
  image: File
  imageUrl: string
  ref?: Ref<PostImageEditorHandle>
}

const canvasToFile = (
  canvas: HTMLCanvasElement,
  name: string,
  type: string,
  quality?: number,
): Promise<File> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== type) {
          reject(new Error('Failed to save image'))
          return
        }

        resolve(new File([blob], name, { type }))
      },
      type,
      quality,
    )
  })
}

export const PostImageEditor = ({ image, imageUrl, ref }: PostImageEditorProps) => {
  const getImageDataRef = useRef<getCurrentImgDataFunction | undefined>(undefined)

  useImperativeHandle(ref, () => ({
    save: async () => {
      const getImageData = getImageDataRef.current

      if (!getImageData) {
        throw new Error('Image editor is not ready')
      }

      const isJpeg = image.type === 'image/jpeg'
      const extension = isJpeg ? 'jpeg' : 'png'
      const quality = isJpeg ? 0.9 : undefined
      const baseName = image.name.replace(/^(.+)\.[^.]*$/, '$1')
      const matchingExtension = isJpeg ? /\.jpe?g$/i : /\.png$/i
      const fileName = matchingExtension.test(image.name) ? image.name : `${baseName}.${extension}`
      const result = getImageData({ name: baseName, extension, quality }, 1, true)

      try {
        const canvas = result.imageData.imageCanvas

        if (!canvas) {
          throw new Error('Image canvas is unavailable')
        }

        return await canvasToFile(canvas, fileName, image.type, quality)
      } finally {
        result.hideLoadingSpinner()
      }
    },
  }))

  return (
    <div className={s.editorContainer}>
      <FilerobotImageEditor
        source={imageUrl}
        theme={editorTheme}
        savingPixelRatio={1}
        previewPixelRatio={1}
        observePluginContainerSize
        getCurrentImgDataFnRef={getImageDataRef}
        removeSaveButton
        tabsIds={['Adjust', 'Filters', 'Finetune']}
        defaultTabId="Adjust"
        defaultToolId="Crop"
      />
    </div>
  )
}
