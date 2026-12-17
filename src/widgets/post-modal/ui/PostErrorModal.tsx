'use client'

import { Modal } from '@shared/ui/Modal'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@shared/ui/Button'

type Props = {
  open: boolean
  error: string
}

export const PostErrorModal = ({ open, error }: Props) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleCloseErrorModal = () => {
    const params = new URLSearchParams(searchParams.toString())
    console.log(params)
    params.delete('postId')

    const query = params.toString()

    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <>
      <Modal open={open} title="Error fetching post" onOpenChange={handleCloseErrorModal}>
        <p className="text-regular">{error}</p>
        <Button variant="primary" onClick={() => handleCloseErrorModal()}>
          Ok
        </Button>
      </Modal>
    </>
  )
}
