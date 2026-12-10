import { useId, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import './Choice.css'

/* ---------- Switch ---------- */

export function Switch({
  checked,
  onChange,
  labelledBy,
  describedBy,
  disabled,
}: {
  checked: boolean
  onChange: (on: boolean) => void
  labelledBy: string
  describedBy?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      className="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="switch__thumb">{checked && <Check aria-hidden />}</span>
    </button>
  )
}

/** A row with icon, title, explanation and a switch at the end. */
export function SwitchRow({
  icon,
  title,
  detail,
  checked,
  onChange,
  disabled,
  stateText,
  level = 3,
  children,
}: {
  icon: ReactNode
  title: string
  detail: ReactNode
  checked: boolean
  onChange: (on: boolean) => void
  disabled?: boolean
  /** Text shown next to the switch. Defaults to On / Off. */
  stateText?: string
  level?: 2 | 3
  children?: ReactNode
}) {
  const id = useId()
  const Title = `h${level}` as const
  return (
    <section className="switch-row" aria-labelledby={`${id}-t`}>
      <div className="switch-row__head">
        <span className="switch-row__icon" aria-hidden>
          {icon}
        </span>
        <div className="switch-row__text">
          <Title id={`${id}-t`} className="t-strong">
            {title}
          </Title>
          <p id={`${id}-d`} className="t-body c-caption">
            {detail}
          </p>
        </div>
        <div className="switch-row__control">
          <span className="t-label" aria-hidden>
            {stateText ?? (checked ? 'On' : 'Off')}
          </span>
          <Switch
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            labelledBy={`${id}-t`}
            describedBy={`${id}-d`}
          />
        </div>
      </div>
      {checked && children && <div className="switch-row__body">{children}</div>}
    </section>
  )
}

/* ---------- Checkbox ---------- */

export function Checkbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (on: boolean) => void
  children: ReactNode
}) {
  return (
    <label className="checkbox">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="checkbox__box" aria-hidden>
        <Check />
      </span>
      <span>{children}</span>
    </label>
  )
}

/* ---------- Radio cards ---------- */

export interface RadioOption {
  value: string
  label: string
  detail?: string
  note?: string
}

export function RadioCards({
  legend,
  hint,
  value,
  options,
  onChange,
}: {
  legend: string
  hint?: string
  value: string
  options: RadioOption[]
  onChange: (value: string) => void
}) {
  const name = useId()
  return (
    <fieldset className="radio-cards">
      <legend className="t-label">{legend}</legend>
      {hint && <p className="t-body c-caption">{hint}</p>}
      <div className="radio-cards__list">
        {options.map((o) => (
          <label key={o.value} className="radio-card">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            <span className="radio-card__dot" aria-hidden />
            <span className="radio-card__text">
              <span className="t-label">
                {o.label}
                {o.note && <span className="radio-card__note"> ({o.note})</span>}
              </span>
              {o.detail && <span className="t-caption">{o.detail}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/* ---------- Tags that can be turned on and off ---------- */

export function TagGroup({
  legend,
  values,
  options,
  onChange,
  error,
}: {
  legend: string
  values: number[]
  options: { value: number; label: string }[]
  onChange: (values: number[]) => void
  error?: ReactNode
}) {
  const id = useId()
  return (
    <div className="tag-group" role="group" aria-labelledby={id}>
      <p id={id} className="t-label">
        {legend}
      </p>
      <div className="tag-group__list">
        {options.map((o) => {
          const on = values.includes(o.value)
          return (
            <button
              key={o.value}
              type="button"
              className="tag"
              aria-pressed={on}
              onClick={() => onChange(on ? values.filter((v) => v !== o.value) : [...values, o.value])}
            >
              {on && <Check aria-hidden />}
              {o.label}
            </button>
          )
        })}
      </div>
      {error}
    </div>
  )
}

/* ---------- Button group: pick one view ---------- */

export function ButtonGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string; icon?: ReactNode }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="button-group" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="button-group__item"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}
