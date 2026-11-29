'use client'

import { useImperativeHandle, useRef, useState } from 'react'
import type { Ref } from 'react'
import type { getCurrentImgDataFunction } from 'react-filerobot-image-editor'
import dynamic from 'next/dynamic'

import s from './PostImageEditor.module.css'

const FilerobotImageEditor = dynamic(() => import('react-filerobot-image-editor'), { ssr: false })

const editorTheme = {
  palette: {
    'bg-primary': '#333333',
    'bg-secondary': '#171717',
    'bg-primary-active': '#397DF6',
    'bg-primary-hover': '#444444',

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
  imageUrl: string
  onSave: (file: File) => void
  ref?: Ref<PostImageEditorHandle>
}

const canvasToFile = (canvas: HTMLCanvasElement): Promise<File> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to save image'))
        return
      }

      resolve(
        new File([blob], 'edited-image.png', {
          type: 'image/png',
        }),
      )
    }, 'image/png')
  })
}

export const PostImageEditor = ({ imageUrl, onSave, ref }: PostImageEditorProps) => {
  const [isOpen, setIsOpen] = useState(true)

  const getImageDataRef = useRef<getCurrentImgDataFunction | undefined>(undefined)

  useImperativeHandle(ref, () => ({
    save: async () => {
      const getImageData = getImageDataRef.current

      if (!isOpen || !getImageData) {
        throw new Error('Image editor is not ready')
      }

      const result = getImageData(
        {
          name: 'edited-image',
          extension: 'png',
        },
        1,
      )

      try {
        const canvas = result.imageData.imageCanvas

        if (!canvas) {
          throw new Error('Image canvas is unavailable')
        }

        return await canvasToFile(canvas)
      } finally {
        result.hideLoadingSpinner()
      }
    },
  }))

  if (!isOpen) return null

  return (
    <div className={s.editorContainer}>
      <FilerobotImageEditor
        source={imageUrl}
        theme={editorTheme}
        savingPixelRatio={1}
        previewPixelRatio={1}
        observePluginContainerSize
        getCurrentImgDataFnRef={getImageDataRef}
        onSave={async (editedImageObject) => {
          const canvas = editedImageObject.imageCanvas

          if (!canvas) {
            throw new Error('Image canvas is unavailable')
          }

          const file = await canvasToFile(canvas)

          onSave(file)
        }}
        onClose={() => setIsOpen(false)}
        tabsIds={['Adjust', 'Filters', 'Finetune']}
        defaultTabId="Adjust"
        defaultToolId="Crop"
      />
    </div>
  )
}
