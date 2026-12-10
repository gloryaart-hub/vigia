import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Ellipsis } from 'lucide-react'
import { ButtonIcon } from './Button'
import './Dropdown.css'

export interface MenuAction {
  label: string
  icon: ReactNode
  /** Deletes something. Shown in red, after a line. */
  destructive?: boolean
  run: () => void
}

/** Three dots that open a list of actions. */
export function MenuButton({ label, actions }: { label: string; actions: MenuAction[] }) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]

  useEffect(() => {
    if (!open) return
    items()[0]?.focus()
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const close = () => {
    setOpen(false)
    root.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return
    const list = items()
    const at = list.indexOf(document.activeElement as HTMLElement)
    const to: Record<string, number> = {
      ArrowDown: (at + 1) % list.length,
      ArrowUp: (at - 1 + list.length) % list.length,
      Home: 0,
      End: list.length - 1,
    }
    if (e.key in to) {
      e.preventDefault()
      list[to[e.key]].focus()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div className="menu-button" ref={root} onKeyDown={onKeyDown}>
      <ButtonIcon
        label={label}
        icon={<Ellipsis aria-hidden />}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => {
          const box = root.current!.getBoundingClientRect()
          setUp(window.innerHeight - box.bottom < 200)
          setOpen((o) => !o)
        }}
      />
      <div
        id={`${id}-menu`}
        role="menu"
        aria-label={label}
        className={`dropdown__menu menu-button__list ${up ? 'menu-button__list--up' : ''}`}
        hidden={!open}
      >
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={`menu-button__item ${a.destructive ? 'menu-button__item--destructive' : ''}`}
            onClick={() => {
              close()
              a.run()
            }}
          >
            {a.icon}
            {a.label}
          </button>
        ))}
      </div>
    </div>
  )
}
