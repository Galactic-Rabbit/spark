'use client'

import { useState } from 'react'
import { Radio, RadioGroup } from '@shared/ui/RadioGroup'
import s from './AcoountManagement.module.css'
import { Button } from '@shared/ui/Button'
import { Paypal, Stripe } from '@shared/ui/icons'

export const AccountManagementTab = () => {
  const [accountType, setAccountType] = useState('personal')
  const [payment, setPayment] = useState('$10 per 1 Day')

  return (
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
            <Button variant={'secondary'} className={s.button}>
              <Paypal />
            </Button>
            <p className={'text-regular-sm'}>Or</p>
            <Button variant={'secondary'} className={s.button}>
              <Stripe />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
