import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Calendar as CalendarIcon, CalendarCheck, Check, ChevronLeft, ChevronRight, CircleCheck, Clock, EyeOff } from 'lucide-react'
import { Button, ButtonIcon } from '../../components/Button'
import { ButtonGroup } from '../../components/Choice'
import { KIND_ICON } from '../../components/AssignTable'
import { AvatarGroup } from '../../components/Feedback'
import {
  addDays,
  byUrgency,
  dueText,
  formatDay,
  formatLength,
  formatTime,
  peopleNames,
  sameDay,
  startOfDay,
  startOfWeek,
  useAgency,
  youFirst,
  type Item,
} from '../../data/agency'
import { ME, plural } from '../../data/model'
import { useStore } from '../../data/store'
import { ITEM_STATE, ItemIcon, breakable, itemTone } from './parts'
import { useShell } from './AppShell'
import './Calendar.css'

type Filter = 'down' | 'certificate' | 'domain'
type View = 'month' | 'week'

const FILTERS: { value: Filter; label: string; icon: typeof CalendarIcon }[] = [
  { value: 'down', label: 'Not loading', icon: KIND_ICON.down },
  { value: 'certificate', label: 'Certificates', icon: KIND_ICON.certificate },
  { value: 'domain', label: 'Domains', icon: KIND_ICON.domain },
]

/** Lines that fit in a day. */
const LINES: Record<View, number> = { month: 3, week: 6 }

const month = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long' })
const rangeText = (from: Date, to: Date) =>
  from.getMonth() === to.getMonth()
    ? `${from.getDate()} to ${to.getDate()} ${month(to)}`
    : `${from.getDate()} ${month(from)} to ${to.getDate()} ${month(to)}`

/** The fewest words that still tell what it is. */
const tileText = (i: Item) => {
  if (i.kind === 'down') return i.state === 'now' ? 'Not loading' : 'Was down'
  if (i.state === 'solved') return 'Renewed'
  if (i.state === 'auto') return 'On its own'
  if (i.kind === 'domain') return 'Domain'
  return i.site.certificate.late ? 'Overdue' : 'Certificate'
}

const siteName = (i: Item) => (i.kind === 'domain' ? i.site.address.domain : i.site.label)

interface DayProps {
  day: Date
  items: Item[]
  now: Date
  view: View
  selected: boolean
  outside: boolean
  unknown: boolean
  onSelect: () => void
}

function Day({ day, items, now, view, selected, outside, unknown, onSelect }: DayProps) {
  const today = sameDay(day, now)
  const past = day < startOfDay(now)
  const max = LINES[view]
  const shown = items.slice(0, items.length > max ? max - 1 : max)
  const hidden = items.length - shown.length
  const what = items.length
    ? `${plural(items.length, 'event', 'events')}: ${items.map((i) => `${i.short}, ${siteName(i)}`).join('; ')}`
    : unknown
      ? 'not watching yet'
      : past
        ? 'no problems'
        : 'nothing due'
  return (
    <button
      type="button"
      className={`day ${today ? 'day--today' : ''} ${past ? 'day--past' : ''} ${outside || unknown ? 'day--outside' : ''}`}
      data-day={day.getTime()}
      tabIndex={selected ? 0 : -1}
      aria-pressed={selected}
      aria-current={today ? 'date' : undefined}
      aria-label={`${formatDay(day)}${today ? ', today' : ''}, ${what}`}
      onClick={onSelect}
    >
      <span className="day__head">
        <span className="day__number">{day.getDate()}</span>
        {today && <span className="day__today">Today</span>}
      </span>
      <span className="day__lines">
        {shown.map((i) => (
          <span key={i.id} className={`day__line tone--${itemTone(i)} ${i.state === 'auto' ? 'day__line--auto' : ''}`}>
            <ItemIcon item={i} />
            <span className="day__what">{tileText(i)}</span>
            {view === 'week' && <span className="day__site">{breakable(siteName(i))}</span>}
          </span>
        ))}
        {hidden > 0 && <span className="day__more">{hidden} more</span>}
      </span>
    </button>
  )
}

function Event({ item }: { item: Item }) {
  const { openItem } = useShell()
  const { now } = useAgency()
  const down = item.kind === 'down'
  const length = down ? formatLength(((item.endedAt ?? now).getTime() - item.at.getTime()) / 60_000) : ''
  return (
    <button type="button" className={`event tone--${itemTone(item)} ${item.state === 'auto' ? 'event--auto' : ''}`} onClick={() => openItem(item.id)}>
      <span className="event__bar" aria-hidden />
      <span className="event__title">
        <ItemIcon item={item} />
        <span className="t-strong">{item.short}</span>
      </span>
      <span className="event__site t-caption">{breakable(siteName(item))}</span>
      <span className="event__when t-caption">
        {down ? <Clock aria-hidden /> : item.state === 'solved' ? <CalendarCheck aria-hidden /> : <CalendarIcon aria-hidden />}
        <span>
          {down
            ? item.endedAt
              ? `${formatTime(item.at)} to ${formatTime(item.endedAt)}`
              : ITEM_STATE.now.label
            : item.state === 'solved'
              ? 'Done'
              : item.state === 'auto'
                ? ITEM_STATE.auto.label
                : `Ends ${dueText(item.daysLeft)}`}
        </span>
        {length && <span className="event__length">{length}</span>}
      </span>
      {item.state !== 'auto' && item.state !== 'solved' && (
        <span className="event__who t-caption">
          {item.assignees.length > 0 && <AvatarGroup people={youFirst(item.assignees)} />}
          <span>
            {item.takenBy
              ? `${item.takenBy.id === ME ? 'You’re' : `${item.takenBy.name.split(' ')[0]} is`} on it`
              : item.assignees.length
                ? peopleNames(item.assignees, true)
                : 'Nobody is alerted'}
          </span>
        </span>
      )}
    </button>
  )
}

/** Everything that happened or is due on the chosen day. */
interface PanelProps {
  day: Date
  items: Item[]
  /** There is something, but the filters leave it out. */
  filtered: boolean
  now: Date
  unknown: boolean
}

function DayPanel({ day, items, filtered, now, unknown }: PanelProps) {
  const past = day < startOfDay(now)
  const away = Math.round((startOfDay(day).getTime() - startOfDay(now).getTime()) / 86_400_000)
  const name = away === 0 ? 'Today' : away === 1 ? 'Tomorrow' : away === -1 ? 'Yesterday' : day.toLocaleDateString('en-GB', { weekday: 'long' })
  const timed = items.filter((i) => i.hasTime).sort((a, b) => a.at.getTime() - b.at.getTime())
  const dated = items.filter((i) => !i.hasTime).sort(byUrgency)
  return (
    <section className="cal__panel" aria-label="Chosen day">
      <div className="cal__panel-inner" key={day.getTime()}>
        <header className="cal__panel-head" aria-live="polite">
          <h3 className="t-body-lg">{name}</h3>
          <p className="t-caption">
            {day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            <span className="sr-only">, {plural(items.length, 'event', 'events')}</span>
          </p>
        </header>
        {timed.map((i) => (
          <div className="cal__slot" key={i.id}>
            <p className="cal__time t-caption">{formatTime(i.at)}</p>
            <Event item={i} />
          </div>
        ))}
        {dated.length > 0 && (
          <div className="cal__slot">
            <p className="cal__time t-caption">During the day</p>
            {dated.map((i) => (
              <Event key={i.id} item={i} />
            ))}
          </div>
        )}
        {!items.length && (
          <div className="cal__nothing">
            {filtered || !past ? <CalendarIcon aria-hidden /> : unknown ? <EyeOff aria-hidden /> : <CircleCheck aria-hidden />}
            <p className="t-label">{filtered ? 'Nothing of this type' : !past ? 'Nothing due' : unknown ? 'We weren’t watching yet' : 'No problems'}</p>
            <p className="t-caption">
              {filtered ? 'There is something else this day. Turn on the other types to see it.' : !past ? 'Nobody has to do anything this day.' : unknown ? 'We started later.' : 'Everything loaded fine.'}
            </p>
          </div>
        )}
        <ul className="cal__key t-caption" aria-label="Meaning of the colors">
          <li className="tone--error">Needs someone now</li>
          <li className="tone--warning">In 7 days or less</li>
          <li className="tone--information">Later</li>
          <li className="tone--neutral">Over</li>
          <li className="cal__key-auto">Renews on its own</li>
        </ul>
      </div>
    </section>
  )
}

/** The main widget: what happened and what is coming, day by day. */
export function Calendar() {
  const { now, items } = useAgency()
  const { allAddresses } = useStore()
  // Sample clients have always been watched, so they have no date.
  const since = allAddresses.length ? Math.min(...allAddresses.map((a) => a.addedAt ?? 0)) : now.getTime()
  const [view, setView] = useState<View>('week')
  const [selected, setSelected] = useState(() => startOfDay(now))
  const [filters, setFilters] = useState<Filter[]>(FILTERS.map((f) => f.value))
  const grid = useRef<HTMLDivElement>(null)
  /** The last move was made with the keyboard, so the focus follows the day. */
  const moved = useRef(false)

  const first = new Date(selected.getFullYear(), selected.getMonth(), 1)
  const last = new Date(selected.getFullYear(), selected.getMonth() + 1, 0)
  const from = startOfWeek(view === 'month' ? first : selected)
  const count = view === 'month' ? (Math.round((startOfWeek(last).getTime() - from.getTime()) / 604_800_000) + 1) * 7 : 7
  const days = Array.from({ length: count }, (_, i) => addDays(from, i))
  const range: [Date, Date] = view === 'month' ? [first, addDays(last, 1)] : [from, addDays(from, 7)]

  // False alarms stay in Alerts: nobody has to do anything about them.
  const known = items.filter((i) => i.state !== 'ruledOut')
  const visible = known.filter((i) => filters.includes(i.kind))
  const onDay = (d: Date) => visible.filter((i) => sameDay(i.at, d)).sort(byUrgency)
  const unknownDay = (d: Date) => addDays(d, 1).getTime() <= since

  const inRange = known.filter((i) => i.at >= range[0] && i.at < range[1])
  const needs = inRange.filter((i) => i.state === 'now').length
  const dates = inRange.filter((i) => i.state === 'soon' || i.state === 'later').length
  const solved = inRange.filter((i) => i.state === 'solved').length
  const summary = [
    needs && `${plural(needs, 'problem', 'problems')} right now`,
    dates && `${plural(dates, 'date', 'dates')} coming up`,
    solved && `${solved} solved`,
  ].filter(Boolean)

  const go = (step: number) => {
    const at = view === 'week' ? addDays(from, step * 7) : new Date(selected.getFullYear(), selected.getMonth() + step, 1)
    const end = view === 'week' ? addDays(at, 7) : new Date(at.getFullYear(), at.getMonth() + 1, 1)
    // Opens on today if it is there, or on the first day with something.
    const today = startOfDay(now)
    const next = visible.filter((i) => i.at >= at && i.at < end).sort((a, b) => a.at.getTime() - b.at.getTime())[0]
    setSelected(today >= at && today < end ? today : next ? startOfDay(next.at) : at)
  }

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    grid.current?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus()
  }, [selected])

  const onKeyDown = (e: KeyboardEvent) => {
    const weekday = (selected.getDay() + 6) % 7
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday }
    if (e.key in step) {
      e.preventDefault()
      moved.current = true
      setSelected(addDays(selected, step[e.key]))
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      moved.current = true
      go(e.key === 'PageUp' ? -1 : 1)
    }
  }

  // An empty calendar would look like good news, so the last filter can't be turned off.
  const toggle = (f: Filter) =>
    setFilters((list) => {
      const next = list.includes(f) ? list.filter((x) => x !== f) : [...list, f]
      return next.length ? next : FILTERS.map((x) => x.value)
    })

  return (
    <section className="cal" aria-label="Calendar">
      <div className="cal__main">
        <header className="cal__head">
          <h2 className="t-h6 cal__title">{view === 'month' ? `${month(selected)} ${selected.getFullYear()}` : rangeText(from, days[6])}</h2>
          <div className="cal__nav">
            <Button variant="outline" onClick={() => setSelected(startOfDay(now))}>
              Today
            </Button>
            <ButtonGroup
              label="Show in the calendar"
              value={view}
              onChange={(v) => setView(v as View)}
              options={[
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
              ]}
            />
            <div className="cal__arrows">
              <ButtonIcon label={`Previous ${view}`} icon={<ChevronLeft aria-hidden />} onClick={() => go(-1)} />
              <ButtonIcon label={`Next ${view}`} icon={<ChevronRight aria-hidden />} onClick={() => go(1)} />
            </div>
          </div>
        </header>
        <div className="cal__weekdays t-caption" aria-hidden>
          {days.slice(0, 7).map((d) => (
            <span key={d.getTime()}>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
          ))}
        </div>
        <div
          ref={grid}
          className={`cal__grid cal__grid--${view}`}
          role="group"
          aria-label="Days. Move with the arrow keys."
          key={`${view}${from.getTime()}`}
          onKeyDown={onKeyDown}
        >
          {days.map((d) => (
            <Day
              key={d.getTime()}
              day={d}
              now={now}
              view={view}
              items={onDay(d)}
              selected={sameDay(d, selected)}
              outside={view === 'month' && d.getMonth() !== selected.getMonth()}
              unknown={unknownDay(d)}
              onSelect={() => setSelected(d)}
            />
          ))}
        </div>
        <footer className="cal__foot">
          <div className="cal__filters" role="group" aria-label="What to show">
            {FILTERS.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" className="tag" aria-pressed={filters.includes(value)} onClick={() => toggle(value)}>
                {filters.includes(value) ? <Check aria-hidden /> : <Icon aria-hidden />}
                {label}
              </button>
            ))}
          </div>
          <p className="t-label cal__summary" aria-live="polite">
            {summary.length ? `${summary.join(', ')}.` : 'Nothing on these days.'}
          </p>
        </footer>
      </div>
      <DayPanel
        day={selected}
        items={onDay(selected)}
        filtered={known.some((i) => sameDay(i.at, selected) && !filters.includes(i.kind))}
        now={now}
        unknown={unknownDay(selected)}
      />
    </section>
  )
}
