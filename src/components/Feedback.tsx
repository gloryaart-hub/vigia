import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { ButtonIcon } from './Button'
import { initials } from '../data/model'
import './Feedback.css'

export type Status = 'information' | 'success' | 'warning' | 'error'

const ICON = { information: Info, success: CircleCheck, warning: TriangleAlert, error: CircleAlert }

export function Alert({ status, title, children }: { status: Status; title: string; children?: ReactNode }) {
  const Icon = ICON[status]
  return (
    <div className={`alert alert--${status}`} role={status === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden />
      <div className="alert__text">
        <p className="t-strong">{title}</p>
        {children && <p className="t-body">{children}</p>}
      </div>
    </div>
  )
}

export function StatusIndicator({
  status,
  label,
}: {
  status: Status | 'neutral'
  label: string
}) {
  return (
    <span className={`status status--${status}`}>
      <span className="status__dot" aria-hidden />
      {label}
    </span>
  )
}

export function Avatar({ name, photo, size = 'md' }: { name: string; photo?: string; size?: 'sm' | 'md' }) {
  return (
    <span className={`avatar avatar--${size}`} aria-hidden>
      {photo ? <img src={photo} alt="" /> : initials(name)}
    </span>
  )
}

/** Several people, one over the other. Their names are read aloud. */
export function AvatarGroup({
  people,
  max = 3,
  size = 'sm',
}: {
  people: { id: string; name: string; photo?: string }[]
  max?: number
  size?: 'sm' | 'md'
}) {
  const shown = people.length > max ? people.slice(0, max - 1) : people
  const more = people.length - shown.length
  return (
    <span className="avatars" title={people.map((p) => p.name).join(', ')}>
      {shown.map((p) => (
        <Avatar key={p.id} name={p.name} photo={p.photo} size={size} />
      ))}
      {more > 0 && (
        <span className={`avatar avatar--${size} avatar--more`} aria-hidden>
          +{more}
        </span>
      )}
      <span className="sr-only">{people.map((p) => p.name).join(', ')}</span>
    </span>
  )
}

export function Toast({
  status,
  title,
  children,
  onClose,
}: {
  status: Status
  title: string
  children: ReactNode
  onClose: () => void
}) {
  const Icon = ICON[status]
  const [paused, setPaused] = useState(false)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => close.current(), 5000)
    return () => clearTimeout(t)
  }, [paused])

  return (
    <div
      className={`toast toast--${status}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon className="toast__icon" aria-hidden />
      <div className="toast__text">
        <p className="t-strong wrap-any">{title}</p>
        <p className="t-body">{children}</p>
      </div>
      <ButtonIcon size="sm" label="Close" icon={<X aria-hidden />} onClick={onClose} />
    </div>
  )
}

export function Divider() {
  return <hr className="divider" />
}
