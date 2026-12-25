'use client'

import { Button } from '@shared/ui/Button'
import s from './DeletePostModal.module.css'
import { Modal } from '@shared/ui/Modal'
import { useState } from 'react'
import { isApiError } from '@shared/api/apiError'
import { useDeletePostMutation } from '@features/post-delete'
import { usePostModalNavigation } from '@shared/lib/usePostModalNavigation'

type Props = {
  postId: number
  open: boolean
}

export const DeletePostModal = ({ postId, open }: Props) => {
  const [error, setError] = useState<string | null>(null)
  const { mutateAsync, isPending } = useDeletePostMutation()
  const navigate = usePostModalNavigation()

  const handleDelete = async () => {
    setError(null)
    try {
      await mutateAsync(postId)
      navigate('closePostModal')
    } catch (error) {
      setError(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={() => navigate('closeActionModal')}
      className={s.modal}
      title={'Delete post'}
    >
      <p>Are you sure you want to delete this post?</p>
      {error && (
        <p className={`text-regular-sm ${s.error}`} role="alert">
          {error}
        </p>
      )}
      <div className={s.containerBtn}>
        <Button variant="outline" onClick={handleDelete} disabled={isPending} className={s.button}>
          Yes
        </Button>
        <Button variant="primary" onClick={() => navigate('closeActionModal')} className={s.button}>
          No
        </Button>
      </div>
    </Modal>
  )
}
