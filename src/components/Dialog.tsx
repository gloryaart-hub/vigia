import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button, ButtonIcon } from './Button'
import './Dialog.css'

interface DialogProps {
  type?: 'drawer' | 'modal'
  title: ReactNode
  onClose: () => void
  /** Clicking outside does not close it. For actions that can't be undone. */
  destructive?: boolean
  footer?: ReactNode
  children: ReactNode
}

/** Modal and Drawer. The browser keeps the focus inside and closes it with Esc. */
export function Dialog({ type = 'drawer', title, onClose, destructive, footer, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const el = ref.current
    const before = document.activeElement as HTMLElement | null
    if (el && !el.open) el.showModal()
    return () => {
      el?.close()
      if (before?.isConnected) before.focus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${type}`}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close.current()
      }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && !destructive) close.current()
      }}
    >
      <div className="dialog__panel">
        <header className="dialog__head">
          <h2 id={id} className="t-h6 wrap-any" tabIndex={-1} autoFocus>
            {title}
          </h2>
          <ButtonIcon label="Close" icon={<X aria-hidden />} onClick={onClose} />
        </header>
        <div className="dialog__body">{children}</div>
        {footer && <footer className="dialog__foot">{footer}</footer>}
      </div>
    </dialog>
  )
}

export function ConfirmModal({
  title,
  body,
  action,
  onConfirm,
  onClose,
}: {
  title: string
  body: string
  action: string
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Dialog
      type="modal"
      title={title}
      onClose={onClose}
      destructive
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            {action}
          </Button>
        </>
      }
    >
      <p className="t-body">{body}</p>
    </Dialog>
  )
}
