import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { BellOff, Check, ChevronDown, UserRoundPlus } from 'lucide-react'
import { Avatar, AvatarGroup } from './Feedback'
import { PersonDrawer } from './PersonForm'
import { ME, type Person } from '../data/model'
import { describePerson, peopleNames, youFirst } from '../data/agency'
import { useStore } from '../data/store'
import './Dropdown.css'

const MENU_SPACE = 320

/** Choose several people, one, or nobody. Stays open while choosing. */
export function PeoplePicker({
  label,
  hideLabel,
  value,
  onChange,
}: {
  label: string
  hideLabel?: boolean
  value: string[]
  onChange: (ids: string[]) => void
}) {
  const { everyone } = useStore()
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [active, setActive] = useState(0)
  const [adding, setAdding] = useState(false)
  const chosen = youFirst(value.flatMap((v) => everyone.find((p) => p.id === v) ?? []))
  // After the people: nobody, and add someone.
  const nobody = everyone.length
  const last = everyone.length + 1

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
    setActive(Math.max(0, everyone.findIndex((p) => value.includes(p.id))))
    setOpen(true)
  }

  const toggle = (p: Person) => onChange(value.includes(p.id) ? value.filter((v) => v !== p.id) : [...value, p.id])

  const choose = (i: number) => {
    if (i < nobody) return toggle(everyone[i])
    setOpen(false)
    if (i === nobody) onChange([])
    else setAdding(true)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        show()
      }
      return
    }
    if (e.key === 'Tab') return setOpen(false)
    const move: Record<string, () => void> = {
      ArrowDown: () => setActive((i) => Math.min(last, i + 1)),
      ArrowUp: () => setActive((i) => Math.max(0, i - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      ' ': () => choose(active),
      Escape: () => setOpen(false),
    }
    if (move[e.key]) {
      e.preventDefault()
      e.stopPropagation()
      move[e.key]()
    }
  }

  return (
    <div className="dropdown" ref={root}>
      <span id={`${id}-label`} className={hideLabel ? 'sr-only' : 't-label'}>
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        className="dropdown__control"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
      >
        {chosen.length ? (
          <span aria-hidden className="dropdown__people">
            <AvatarGroup people={chosen} />
          </span>
        ) : (
          <BellOff className="dropdown__none" aria-hidden />
        )}
        <span id={`${id}-value`} className="dropdown__value">
          {peopleNames(chosen, true)}
        </span>
        <ChevronDown className="dropdown__chevron" aria-hidden />
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-multiselectable
        aria-labelledby={`${id}-label`}
        className={`dropdown__menu ${up ? 'dropdown__menu--up' : ''}`}
        hidden={!open}
      >
        {everyone.map((p, i) => (
          <li
            key={p.id}
            id={`${id}-${i}`}
            role="option"
            aria-selected={value.includes(p.id)}
            className={`dropdown__item ${i === active ? 'dropdown__item--active' : ''}`}
            onPointerMove={() => setActive(i)}
            onClick={() => choose(i)}
          >
            <span className="checkbox__box" data-on={value.includes(p.id) || undefined} aria-hidden>
              <Check />
            </span>
            <Avatar name={p.name} photo={p.photo} size="sm" />
            <span className="dropdown__text">
              <span>{p.id === ME ? `${p.name} (you)` : p.name}</span>
              {p.id !== ME && <span className="t-caption">{describePerson(p)}</span>}
            </span>
          </li>
        ))}
        <li
          id={`${id}-${nobody}`}
          role="option"
          aria-selected={!value.length}
          className={`dropdown__item dropdown__item--split ${active === nobody ? 'dropdown__item--active' : ''}`}
          onPointerMove={() => setActive(nobody)}
          onClick={() => choose(nobody)}
        >
          <BellOff aria-hidden />
          <span className="dropdown__text">
            <span>Nobody</span>
            <span className="t-caption">It will only show in Vigía</span>
          </span>
          {!value.length && <Check className="dropdown__check" aria-hidden />}
        </li>
        <li
          id={`${id}-${last}`}
          role="option"
          aria-selected={false}
          className={`dropdown__item ${active === last ? 'dropdown__item--active' : ''}`}
          onPointerMove={() => setActive(last)}
          onClick={() => choose(last)}
        >
          <UserRoundPlus aria-hidden />
          <span className="dropdown__text">Add someone…</span>
        </li>
      </ul>
      {adding && (
        <PersonDrawer
          onClose={() => setAdding(false)}
          onAdded={(newId) => {
            setAdding(false)
            onChange([...value, newId])
          }}
        />
      )}
    </div>
  )
}
