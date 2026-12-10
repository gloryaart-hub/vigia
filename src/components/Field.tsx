import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { CircleAlert, CircleCheck, Eye, EyeOff } from 'lucide-react'
import { ButtonIcon } from './Button'
import './Field.css'

export function HintText({
  id,
  type = 'default',
  children,
}: {
  id?: string
  type?: 'default' | 'error' | 'success'
  children: ReactNode
}) {
  return (
    <p id={id} className={`hint hint--${type}`}>
      {type === 'error' && <CircleAlert aria-hidden />}
      {type === 'success' && <CircleCheck aria-hidden />}
      <span>{children}</span>
    </p>
  )
}

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label: string
  hint?: ReactNode
  hintType?: 'default' | 'success'
  error?: string | null
  prefix?: string
  trailing?: ReactNode
  inputRef?: Ref<HTMLInputElement>
}

export function Field({
  label,
  hint,
  hintType = 'default',
  error,
  prefix,
  trailing,
  inputRef,
  className = '',
  ...input
}: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const showHint = Boolean(error || hint)
  return (
    <div className={`field ${className}`}>
      <label className="t-label" htmlFor={id}>
        {label}
      </label>
      <div
        className={`field__box ${error ? 'field__box--error' : ''} ${input.disabled ? 'field__box--disabled' : ''}`}
      >
        {prefix && (
          <span className="field__prefix" aria-hidden>
            {prefix}
          </span>
        )}
        <input
          {...input}
          ref={inputRef}
          id={id}
          className="field__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={showHint ? hintId : undefined}
        />
        {trailing}
      </div>
      {showHint && (
        <HintText id={hintId} type={error ? 'error' : hintType}>
          {error || hint}
        </HintText>
      )}
    </div>
  )
}

export function PasswordField(props: Omit<FieldProps, 'type' | 'trailing'>) {
  const [visible, setVisible] = useState(false)
  return (
    <Field
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <ButtonIcon
          size="sm"
          label={visible ? 'Hide password' : 'Show password'}
          icon={visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          onClick={() => setVisible((v) => !v)}
        />
      }
    />
  )
}
