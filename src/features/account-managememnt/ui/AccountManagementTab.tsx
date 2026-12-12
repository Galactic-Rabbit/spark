'use client'

import { useState } from 'react'
import { Radio, RadioGroup } from '@shared/ui/RadioGroup'
import s from './AcoountManagement.module.css'
import { Button } from '@shared/ui/Button'
import { Paypal, Stripe } from '@shared/ui/icons'
import { Modal } from '@shared/ui/Modal'
import { CheckBox } from '@shared/ui/CheckBox'

export const AccountManagementTab = () => {
  const [accountType, setAccountType] = useState('personal')
  const [payment, setPayment] = useState('$10 per 1 Day')
  const [showModal, setShowModal] = useState(false)
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState(false)

  const changeCheckbox = () => {
    setChecked(!checked)
  }

  return (
    <>
      {showModal && (
        <Modal
          title={'Create payment'}
          open={showModal}
          className={s.modal}
          onOpenChange={() => setShowModal(false)}
        >
          <p className={'text-regular'}>
            Auto-renewal will be enabled with this payment. You can disable it anytime in your
            profile settings
          </p>
          <div className={s.wrapperBtnCheck}>
            <CheckBox checked={checked} onChange={changeCheckbox} label={'I agree'} />
            <Button
              variant={'primary'}
              disabled={!checked}
              onClick={() => setShowModal(false)}
              className={s.buttonOk}
            >
              Ok
            </Button>
          </div>
        </Modal>
      )}
      {error && (
        <Modal
          title={'Error'}
          open={showModal}
          className={s.modal}
          onOpenChange={() => setShowModal(false)}
        >
          <p className={'text-regular'}>Transaction failed. Please, write to support</p>
          <Button
            variant={'primary'}
            disabled={!checked}
            onClick={() => setShowModal(false)}
            className={s.buttonError}
          >
            Back to payment
          </Button>
        </Modal>
      )}
      <div className={s.container}>
        <RadioGroup label="Account type:" value={accountType} onValueChange={setAccountType}>
          <Radio value="personal" label="Personal" />
          <Radio value="business" label="Business" />
        </RadioGroup>
        {accountType === 'business' && (
          <div className={s.wrapperCost}>
            <RadioGroup label="Your subscription costs:" value={payment} onValueChange={setPayment}>
              <Radio value="$10 per 1 Day" label="$10 per 1 Day" />
              <Radio value="$50 per 7 Day" label="$50 per 7 Day" />
              <Radio value="$100 per month" label="$100 per month" />
            </RadioGroup>
            <div className={s.buttonWrapper}>
              <Button variant={'secondary'} className={s.button} onClick={() => setShowModal(true)}>
                <Paypal />
              </Button>
              <p className={'text-regular-sm'}>Or</p>
              <Button variant={'secondary'} className={s.button} onClick={() => setShowModal(true)}>
                <Stripe />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
