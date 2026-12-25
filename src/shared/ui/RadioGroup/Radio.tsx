'use client'

import { RadioGroup as RadixRadioGroup } from 'radix-ui'
import { ReactNode, useId } from 'react'
import s from './Radio.module.css'

type RadioGroupProps = {
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  name?: string
  className?: string
  children: ReactNode
}

export const RadioGroup = ({
  label,
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  className,
  children,
}: RadioGroupProps) => {
  return (
    <div className={`${s.group} ${className ?? ''}`.trim()}>
      {label && <span className={`text-bold ${s.groupLabel}`}>{label}</span>}
      <RadixRadioGroup.Root
        className={s.root}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name}
        aria-label={label}
      >
        {children}
      </RadixRadioGroup.Root>
    </div>
  )
}

type RadioProps = {
  value: string
  label: string | ReactNode
  disabled?: boolean
  className?: string
}

export const Radio = ({ value, label, disabled, className }: RadioProps) => {
  const id = useId()

  return (
    <div className={`${s.item} ${className ?? ''}`.trim()}>
      <RadixRadioGroup.Item id={id} className={s.itemControl} value={value} disabled={disabled}>
        <RadixRadioGroup.Indicator className={s.itemIndicator} />
      </RadixRadioGroup.Item>
      <label htmlFor={id} className={`text-regular-sm ${s.itemLabel}`}>
        {label}
      </label>
    </div>
  )
}
