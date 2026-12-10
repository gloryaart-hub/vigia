import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import './Button.css'

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** `destructive` confirms a removal; `destructive-quiet` only starts one. */
  variant?: 'default' | 'outline' | 'transparent' | 'destructive' | 'destructive-quiet'
  size?: 'sm' | 'md' | 'lg'
  iconLeft?: ReactNode
  iconRight?: ReactNode
  loading?: boolean
  block?: boolean
  submit?: boolean
}

export function Button({
  variant = 'default',
  size = 'md',
  iconLeft,
  iconRight,
  loading = false,
  block = false,
  submit = false,
  className = '',
  children,
  onClick,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={submit ? 'submit' : 'button'}
      className={`btn btn--${variant} btn--${size} ${block ? 'btn--block' : ''} ${className}`}
      aria-busy={loading || undefined}
      onClick={
        loading
          ? (e) => {
              e.preventDefault()
            }
          : onClick
      }
    >
      {loading ? <LoaderCircle className="btn__spinner" aria-hidden /> : iconLeft}
      <span>{children}</span>
      {iconRight}
    </button>
  )
}

interface ButtonIconProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Required: what a screen reader announces. */
  label: string
  icon: ReactNode
  size?: 'sm' | 'md'
}

export function ButtonIcon({ label, icon, size = 'md', className = '', ...rest }: ButtonIconProps) {
  return (
    <button
      {...rest}
      type="button"
      aria-label={label}
      title={label}
      className={`btn btn--quiet btn--icon btn--${size} ${className}`}
    >
      {icon}
    </button>
  )
}
