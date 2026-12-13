'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Radio, RadioGroup } from '@shared/ui/RadioGroup'
import s from './AcoountManagement.module.css'
import { Button } from '@shared/ui/Button'
import { Paypal, Stripe } from '@shared/ui/icons'
import { Modal } from '@shared/ui/Modal'
import { CheckBox } from '@shared/ui/CheckBox'
import { useCreatePaymentSubscriptionMutation } from '../api/useCreatePaymentSubscription.mutation'
import { useGetCostOfPaymentSubscription } from '../api/useGetCostOfPaymentSubscription.query'
import { useGetCurrentPaymentSubscriptions } from '../api/useGetCurrentPaymentSubscriptions.query'
import type { components } from '@shared/api/types'

type SubscriptionInput = components['schemas']['CreateSubscriptionInputDto']
type PaymentType = SubscriptionInput['paymentType']
type SubscriptionType = SubscriptionInput['typeSubscription']

type PlanOption = {
  type: SubscriptionType
  amount: number
  label: string
}

const PERIOD_LABELS: Record<SubscriptionType, string> = {
  DAY: 'per 1 Day',
  WEEKLY: 'per 7 Day',
  MONTHLY: 'per month',
}

const formatDate = (iso?: string) => {
  if (!iso) return '—'

  const date = new Date(iso)

  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('ru-RU')
}

export const AccountManagementTab = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [accountType, setAccountType] = useState('personal')
  const [payment, setPayment] = useState<SubscriptionType | null>(null)
  const [paymentType, setPaymentType] = useState<PaymentType>('STRIPE')
  const [showModal, setShowModal] = useState(false)
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState(false)

  const { mutate, isPending } = useCreatePaymentSubscriptionMutation()
  const { data: prices, isLoading, isError } = useGetCostOfPaymentSubscription()
  const { data: currentSubscriptions } = useGetCurrentPaymentSubscriptions()

  // Активная подписка: данные с сервера (при 404 data === undefined)
  const currentSubscription = currentSubscriptions?.data[0]
  const hasAutoRenewal = currentSubscriptions?.hasAutoRenewal ?? false

  // «Next payment» — дата следующего списания, т.е. конец текущего периода
  const expireAt = formatDate(currentSubscription?.endDateOfSubscription)
  const nextPayment = currentSubscription?.autoRenewal
    ? formatDate(currentSubscription.endDateOfSubscription)
    : '—'

  // Тарифы и цены приходят с сервера: { amount, typeDescription }
  const plans: PlanOption[] = (prices?.data ?? []).map(({ typeDescription, amount }) => ({
    type: typeDescription,
    amount,
    label: `$${amount} ${PERIOD_LABELS[typeDescription]}`,
  }))

  const selectedPlan = plans.find((plan) => plan.type === payment) ?? plans[0]

  // Stripe возвращает сюда с ?success=true — после полной перезагрузки
  // результат оплаты читаем из URL, а не из React-стейта
  const success = searchParams.get('success') === 'true'

  const closeSuccess = () => {
    router.replace(pathname, { scroll: false }) // убрать ?success=true из адреса
  }

  const changeCheckbox = () => {
    setChecked(!checked)
  }

  const changePlan = (value: string) => {
    const nextPlan = plans.find((plan) => plan.type === value)

    if (nextPlan) {
      setPayment(nextPlan.type)
    }
  }

  const openPayment = (type: PaymentType) => {
    if (!selectedPlan) return

    setPaymentType(type)
    setError(false)
    setShowModal(true)
  }

  const redirectToPayment = () => {
    if (!selectedPlan) return

    mutate(
      {
        typeSubscription: selectedPlan.type,
        paymentType,
        amount: selectedPlan.amount,
        // Возвращаемся на ту же страницу
        baseUrl: `${window.location.origin}${pathname}`,
      },
      {
        onSuccess: ({ url }) => window.location.assign(url),
        onError: () => {
          setShowModal(false)
          setError(true)
        },
      },
    )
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
              disabled={!checked || isPending || !selectedPlan}
              onClick={redirectToPayment}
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
          open={error}
          className={s.modal}
          onOpenChange={() => setError(false)}
        >
          <p className={'text-regular'}>Transaction failed. Please, write to support</p>
          <Button variant={'primary'} onClick={() => setError(false)} className={s.buttonErSuc}>
            Back to payment
          </Button>
        </Modal>
      )}
      {success && (
        <Modal title={'Success'} open={success} className={s.modal} onOpenChange={closeSuccess}>
          <p className={'text-regular'}>Payment was successful!</p>
          <Button variant={'primary'} onClick={closeSuccess} className={s.buttonErSuc}>
            OK
          </Button>
        </Modal>
      )}
      <div className={s.container}>
        <div className={s.containerCurrentSub}>
          <h3 className={'text-h3'}>Current Subscription:</h3>
          <div className={s.currentSub}>
            <div className={s.data}>
              <p className={`text-regular-sm ${s.customColor}`}>Expire at</p>
              <p className={'text-bold-sm'}>{expireAt}</p>
            </div>
            <div className={s.data}>
              <p className={`text-regular-sm ${s.customColor}`}>Next payment</p>
              <p className={'text-bold-sm'}>{nextPayment}</p>
            </div>
          </div>
          <CheckBox
            className={s.autoRenewal}
            checked={hasAutoRenewal}
            onChange={() => {}}
            disabled
            label={'Auto-Renewal'}
          />
        </div>
        <RadioGroup label="Account type:" value={accountType} onValueChange={setAccountType}>
          <Radio value="personal" label="Personal" />
          <Radio value="business" label="Business" />
        </RadioGroup>
        {accountType === 'business' && (
          <div className={s.wrapperCost}>
            {isLoading && <p className={'text-regular-sm'}>Loading subscription prices...</p>}
            {isError && <p className={'text-regular-sm'}>Failed to load subscription prices</p>}
            {!isLoading && !isError && (
              <RadioGroup
                label="Change your subscription:"
                value={selectedPlan?.type ?? ''}
                onValueChange={changePlan}
              >
                {plans.map(({ type, label }) => (
                  <Radio key={type} value={type} label={label} />
                ))}
              </RadioGroup>
            )}
            <div className={s.buttonWrapper}>
              <Button
                variant={'secondary'}
                className={s.button}
                disabled={!selectedPlan}
                onClick={() => openPayment('PAYPAL')}
              >
                <Paypal />
              </Button>
              <p className={'text-regular-sm'}>Or</p>
              <Button
                variant={'secondary'}
                className={s.button}
                disabled={!selectedPlan}
                onClick={() => openPayment('STRIPE')}
              >
                <Stripe />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
