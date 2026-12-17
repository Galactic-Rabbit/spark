'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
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
import { useCanceledAutoRenewalMutation } from '../api/useCanceledAutoRenewal.mutation'
import { useRenewAutoRenewalMutation } from '../api/useRenewAutoRenewal.mutation'
import { currentSubscriptionsKey } from '../api/useGetCurrentPaymentSubscriptions.query'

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
  const queryClient = useQueryClient()
  const [accountType, setAccountType] = useState('personal')
  const [payment, setPayment] = useState<SubscriptionType | null>(null)
  const [paymentType, setPaymentType] = useState<PaymentType>('STRIPE')
  const [showModal, setShowModal] = useState(false)
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState(false)

  const { mutate, isPending } = useCreatePaymentSubscriptionMutation()
  const { data: prices, isLoading, isError } = useGetCostOfPaymentSubscription()
  const { data: currentSubscriptions } = useGetCurrentPaymentSubscriptions()
  const { mutate: cancelRn, isPending: isCanceling } = useCanceledAutoRenewalMutation()
  const { mutate: renewRn, isPending: isRenewing } = useRenewAutoRenewalMutation()
  // Активные подписки (при 404 data === undefined); новая подписка идёт вслед за текущей
  const subscriptions = currentSubscriptions?.data ?? []
  const latestSubscription = subscriptions[subscriptions.length - 1]
  // Единственный чекбокс Auto-Renewal относится к самой последней подписке
  const hasAutoRenewal =
    latestSubscription?.autoRenewal ?? currentSubscriptions?.hasAutoRenewal ?? false

  // «Next payment» — дата следующего списания, т.е. конец текущего периода
  const subscriptionRows = subscriptions.length
    ? subscriptions.map((subscription) => ({
        id: subscription.subscriptionId,
        expireAt: formatDate(subscription.endDateOfSubscription),
        nextPayment: subscription.autoRenewal
          ? formatDate(subscription.endDateOfSubscription)
          : '—',
      }))
    : [{ id: 'empty', expireAt: '—', nextPayment: '—' }]

  // Тарифы и цены приходят с сервера: { amount, typeDescription }
  const plans: PlanOption[] = (prices?.data ?? []).map(({ typeDescription, amount }) => ({
    type: typeDescription,
    amount,
    label: `$${amount} ${PERIOD_LABELS[typeDescription]}`,
  }))

  const selectedPlan = plans.find((plan) => plan.type === payment) ?? plans[0]

  // После оплаты платёжная система возвращает сюда с ?success=true/false
  // Результат читаем из URL, а не из React-стейта
  const paymentStatus = searchParams.get('success')
  const success = paymentStatus === 'true'
  const failedReturn = paymentStatus === 'false'
  const errorOpen = error || failedReturn

  const clearPaymentStatus = () => {
    router.replace(pathname, { scroll: false })
  }
  const closeSuccess = () => {
    queryClient.invalidateQueries({ queryKey: currentSubscriptionsKey })
    clearPaymentStatus()
  }
  const closeError = () => {
    setError(false)
    if (failedReturn) clearPaymentStatus()
  }

  const changeCheckbox = (value: boolean) => {
    setChecked(value)
  }
  const cancelRenewal = () => {
    const previousAccountType = accountType

    // Оптимистично: снимаем галочку и переключаем Account type на Personal
    setAccountType('personal')
    cancelRn(undefined, {
      onError: () => setAccountType(previousAccountType),
    })
  }
  const changeAutoRenewal = () => {
    if (hasAutoRenewal) {
      cancelRenewal()
    } else {
      renewRn()
    }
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
    setChecked(false)
    setError(false)
    setShowModal(true)
  }

  const closePaymentModal = () => {
    setShowModal(false)
    setChecked(false)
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
          onOpenChange={closePaymentModal}
        >
          <p className={'text-regular'}>
            Auto-renewal will be enabled with this payment. You can disable it anytime in your
            profile settings
          </p>
          {paymentType === 'PAYPAL' && (
            <p className={`text-regular-sm ${s.warning}`}>
              You need a registered PayPal account with automatic payments permission to use PayPal.
            </p>
          )}
          <div className={s.wrapperBtnCheck}>
            <CheckBox checked={checked} onChange={changeCheckbox} label={'Agree'} />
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
      {errorOpen && (
        <Modal title={'Error'} open={errorOpen} className={s.modal} onOpenChange={closeError}>
          <p className={'text-regular'}>Transaction failed, please try again</p>
          <Button variant={'primary'} onClick={closeError} className={s.buttonErSuc}>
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
          {subscriptionRows.map(({ id, expireAt, nextPayment }) => (
            <div key={id} className={s.currentSub}>
              <div className={s.data}>
                <p className={`text-regular-sm ${s.customColor}`}>Expire at</p>
                <p className={'text-bold-sm'}>{expireAt}</p>
              </div>
              <div className={s.data}>
                <p className={`text-regular-sm ${s.customColor}`}>Next payment</p>
                <p className={'text-bold-sm'}>{nextPayment}</p>
              </div>
            </div>
          ))}
          <CheckBox
            className={s.autoRenewal}
            checked={hasAutoRenewal}
            onChange={changeAutoRenewal}
            disabled={subscriptions.length === 0 || isCanceling || isRenewing}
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
