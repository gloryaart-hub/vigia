import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { HintText } from './Field'
import './Dropdown.css'

export interface DropdownOption {
  value: string
  label: string
  detail?: string
  icon?: ReactNode
}

interface DropdownProps {
  label: string
  /** Hide the label on screen when the text beside it already says it. */
  hideLabel?: boolean
  value: string
  options: DropdownOption[]
  onChange: (value: string) => void
  className?: string
  /** Shown while nothing is chosen. */
  placeholder?: string
  error?: string | null
}

const MENU_SPACE = 320

export function Dropdown({ label, hideLabel, value, options, onChange, className = '', placeholder, error }: DropdownProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [active, setActive] = useState(0)
  const typed = useRef({ text: '', at: 0 })
  const selected = options.find((o) => o.value === value) ?? (placeholder ? undefined : options[0])

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const show = () => {
    const box = root.current?.getBoundingClientRect()
    if (box) setUp(window.innerHeight - box.bottom < MENU_SPACE && box.top > MENU_SPACE)
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }

  const choose = (i: number) => {
    setOpen(false)
    onChange(options[i].value)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        show()
      }
      return
    }
    const last = options.length - 1
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((i) => Math.min(last, i + 1))
        return
      case 'ArrowUp':
        e.preventDefault()
        setActive((i) => Math.max(0, i - 1))
        return
      case 'Home':
        e.preventDefault()
        setActive(0)
        return
      case 'End':
        e.preventDefault()
        setActive(last)
        return
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(active)
        return
      case 'Escape':
        e.preventDefault()
        setOpen(false)
        return
      case 'Tab':
        setOpen(false)
        return
    }
    if (e.key.length === 1) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at > 600 ? '' : typed.current.text) + e.key.toLowerCase(), at: now }
      const found = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text))
      if (found !== -1) setActive(found)
    }
  }

  return (
    <div className={`dropdown ${className}`} ref={root}>
      <span id={`${id}-label`} className={hideLabel ? 'sr-only' : 't-label'}>
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        className={`dropdown__control ${error ? 'dropdown__control--error' : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        {selected?.icon}
        <span id={`${id}-value`} className={`dropdown__value ${selected ? '' : 'dropdown__value--empty'}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown className="dropdown__chevron" aria-hidden />
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className={`dropdown__menu ${up ? 'dropdown__menu--up' : ''}`}
        hidden={!open}
      >
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={o.value === value}
            className={`dropdown__item ${i === active ? 'dropdown__item--active' : ''}`}
            onPointerMove={() => setActive(i)}
            onClick={() => choose(i)}
          >
            {o.icon}
            <span className="dropdown__text">
              <span>{o.label}</span>
              {o.detail && <span className="t-caption">{o.detail}</span>}
            </span>
            {o.value === value && <Check className="dropdown__check" aria-hidden />}
          </li>
        ))}
      </ul>
      {error && (
        <HintText id={`${id}-error`} type="error">
          {error}
        </HintText>
      )}
    </div>
  )
}
