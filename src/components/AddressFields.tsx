import { useEffect, useRef, useState } from 'react'
import { CornerUpRight, Globe, Megaphone, Plus, Trash2 } from 'lucide-react'
import { ButtonIcon } from './Button'
import { Field } from './Field'
import {
  KIND_LABEL,
  newId,
  parseAddress,
  relationNote,
  sameAddress,
  type AddressKind,
  type WatchedAddress,
} from '../data/model'

export const KIND_ICONS = { main: Globe, site: Globe, landing: Megaphone, forward: CornerUpRight }

const KINDS: { kind: Exclude<AddressKind, 'main'>; detail: string; example: string }[] = [
  { kind: 'site', detail: 'A separate site, for example for another part of the business', example: 'client-events.com' },
  { kind: 'landing', detail: 'A page made for a campaign, like promo.client.com or client.com/summer', example: 'promo.client.com' },
  { kind: 'forward', detail: 'Takes visitors to the main website, like client.es', example: 'client.es' },
]

/** What is wrong with each address, by id. `taken` are addresses already in Vigía. */
export function addressErrors(list: WatchedAddress[], taken: string[] = []) {
  const errors: Record<string, string> = {}
  list.forEach((own, i) => {
    const parsed = parseAddress(own.value)
    if ('error' in parsed) errors[own.id] = parsed.error
    else if (list.slice(0, i).some((x) => sameAddress(x.value, own.value)) || taken.some((x) => sameAddress(x, own.value)))
      errors[own.id] = 'You’ve already added this address.'
  })
  return errors
}

interface AddressFieldsProps {
  list: WatchedAddress[]
  onChange: (change: (list: WatchedAddress[]) => WatchedAddress[]) => void
  errors: Record<string, string>
  /** Show every error, not only those of the fields already left. */
  showAll: boolean
  /** Address of the client's main website, when it is not in the list. */
  mainValue?: string
}

/** Web addresses of one client, with buttons to add more of each kind. */
export function AddressFields({ list, onChange, errors, showAll, mainValue }: AddressFieldsProps) {
  const [left, setLeft] = useState<Record<string, boolean>>({})
  const root = useRef<HTMLDivElement>(null)
  const focusId = useRef<string | null>(null)
  const main = mainValue ?? list.find((a) => a.kind === 'main')?.value ?? ''

  useEffect(() => {
    if (!focusId.current) return
    const input = root.current?.querySelector<HTMLInputElement>(`[data-address="${focusId.current}"]`)
    input?.focus()
    input?.scrollIntoView({ block: 'nearest' })
    focusId.current = null
  }, [list.length])

  const add = (kind: AddressKind) => {
    const id = newId()
    focusId.current = id
    onChange((l) => [...l, { id, kind, value: '' }])
  }

  const remove = (id: string) => {
    onChange((l) => l.filter((a) => a.id !== id))
    root.current?.querySelector<HTMLButtonElement>('.add-list button')?.focus()
  }

  return (
    <div className="group" ref={root}>
      {list
        .filter((a) => a.kind !== 'main')
        .map((a) => (
          <div key={a.id} className="extra">
            <Field
              label={KIND_LABEL[a.kind]}
              prefix="https://"
              placeholder={KINDS.find((x) => x.kind === a.kind)?.example}
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              data-address={a.id}
              value={a.value}
              error={showAll || (left[a.id] && a.value.trim()) ? errors[a.id] : null}
              hint={errors[a.id] ? undefined : relationNote(a.kind, a.value, main)}
              onChange={(e) => onChange((l) => l.map((x) => (x.id === a.id ? { ...x, value: cleanAddress(e.target.value) } : x)))}
              onBlur={() => setLeft((x) => ({ ...x, [a.id]: true }))}
            />
            <ButtonIcon
              className="extra__remove"
              label={`Remove ${a.value.trim() || KIND_LABEL[a.kind].toLowerCase()}`}
              icon={<Trash2 aria-hidden />}
              onClick={() => remove(a.id)}
            />
          </div>
        ))}
      <ul className="add-list">
        {KINDS.map(({ kind, detail }) => {
          const Icon = KIND_ICONS[kind]
          return (
            <li key={kind}>
              <button type="button" className="add-list__button" onClick={() => add(kind)}>
                <Icon aria-hidden />
                <span className="add-list__text">
                  <span className="t-label">
                    <span className="sr-only">Add: </span>
                    {KIND_LABEL[kind]}
                  </span>
                  <span className="t-caption">{detail}</span>
                </span>
                <Plus aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** The field already shows https://, so a pasted one is removed. */
export const cleanAddress = (typed: string) => typed.replace(/^\s*https?:\/\//i, '')
