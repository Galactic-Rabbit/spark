import s from './FormError.module.css'

type FormErrorProps = {
  error?: string | null
  className?: string
}

export const FormError = ({ error, className }: FormErrorProps) => {
  return (
    <p className={['text-regular-sm', s.error, className].filter(Boolean).join(' ')} role="alert">
      {error}
    </p>
  )
}
