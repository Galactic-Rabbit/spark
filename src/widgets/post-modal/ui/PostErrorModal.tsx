'use client'

import { Modal } from '@shared/ui/Modal'
import { Button } from '@shared/ui/Button'
import { usePostModalNavigation } from '@shared/lib/usePostModalNavigation'

type Props = {
  open: boolean
  error: string
}

export const PostErrorModal = ({ open, error }: Props) => {
  const navigate = usePostModalNavigation()

  return (
    <>
      <Modal
        open={open}
        title="Error fetching post"
        onOpenChange={() => navigate('closePostModal')}
      >
        <p className="text-regular">{error}</p>
        <Button variant="primary" onClick={() => navigate('closePostModal')}>
          Ok
        </Button>
      </Modal>
    </>
  )
}
