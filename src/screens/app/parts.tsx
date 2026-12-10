import { Fragment, type ReactNode } from 'react'
import { BellOff, CircleCheck, RefreshCw } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { usePage } from '../usePage'
import { KIND_ICON } from '../../components/AssignTable'
import { AvatarGroup, StatusIndicator, type Status } from '../../components/Feedback'
import { daysLeftText, formatDay, formatShort, formatTime, peopleNames, personName, type Item, type Site, type SiteStatus } from '../../data/agency'
import { ME, formatDate } from '../../data/model'
import { useShell } from './AppShell'

export function Page({
  title,
  intro,
  back,
  actions,
  site,
  children,
}: {
  title: string
  /** The title is the name of a website. */
  site?: boolean
  intro?: ReactNode
  back?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  const heading = usePage(title)
  return (
    <div className="page">
      <header className="page__head">
        <div className="page__titles">
          {back}
          <h1 className={`t-h5 wrap-any ${site ? 'page__title--site' : ''}`} ref={heading} tabIndex={-1}>
            {site ? breakable(title) : title}
          </h1>
          {intro && <div className="t-body c-caption">{intro}</div>}
        </div>
        {actions && <div className="page__actions">{actions}</div>}
      </header>
      {children}
    </div>
  )
}

export function Tabs({ label, tabs }: { label: string; tabs: { to: string; also?: string; label: string; count?: number }[] }) {
  const { pathname } = useLocation()
  return (
    <nav className="tabs" aria-label={label}>
      {tabs.map((t) => (
        <Link
          key={t.to}
          to={t.to}
          className="tabs__item"
          aria-current={pathname === t.to || pathname === t.also ? 'page' : undefined}
        >
          <span className="tabs__name" style={{ viewTransitionName: `tab${t.to.replaceAll('/', '-')}` }}>
            {t.label}
            {t.count !== undefined && <span className="tabs__count">{t.count}</span>}
          </span>
        </Link>
      ))}
    </nav>
  )
}

/** Long addresses break before a dot, not in the middle of a word. */
export const breakable = (label: string) =>
  label.split(/(?=[./])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))

/** Marks a link so the name of the website travels to its page. */
export const carry = (e: { currentTarget: HTMLElement }) => {
  e.currentTarget.style.setProperty('view-transition-name', 'site-title')
}

/** A titled block on a page. */
export function Widget({
  title,
  action,
  children,
  className = '',
}: {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`widget ${className}`} aria-label={title}>
      <header className="widget__head">
        <h2 className="t-strong">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  )
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty__icon" aria-hidden>
        {icon}
      </span>
      <p className="t-h6">{title}</p>
      <p className="t-body c-caption">{children}</p>
      {action}
    </div>
  )
}

const SITE_STATUS: Record<SiteStatus, { status: Status | 'neutral'; label: string }> = {
  ok: { status: 'success', label: 'Loads fine' },
  checking: { status: 'neutral', label: 'First check…' },
  verifying: { status: 'information', label: 'Double-checking' },
  down: { status: 'error', label: 'Not loading' },
  paused: { status: 'neutral', label: 'Paused' },
}

export function SiteState({ site }: { site: Site }) {
  const s = SITE_STATUS[site.status]
  const label = site.status === 'ok' && site.kind === 'forward' ? 'Forwards fine' : s.label
  return <StatusIndicator status={s.status} label={label} />
}

export const ITEM_STATE: Record<Item['state'], { status: Status | 'neutral'; label: string }> = {
  now: { status: 'error', label: 'Needs someone now' },
  soon: { status: 'warning', label: 'In 7 days or less' },
  later: { status: 'information', label: 'Later' },
  auto: { status: 'neutral', label: 'Nothing to do' },
  solved: { status: 'success', label: 'Solved' },
  ruledOut: { status: 'neutral', label: 'False alarm' },
}

export const itemTone = (i: Item) =>
  ({ now: 'error', soon: 'warning', later: 'information', auto: 'neutral', solved: 'neutral', ruledOut: 'neutral' })[i.state]

export function ItemIcon({ item }: { item: Item }) {
  const Icon = item.state === 'solved' ? CircleCheck : item.state === 'ruledOut' ? BellOff : item.state === 'auto' ? RefreshCw : KIND_ICON[item.kind]
  return <Icon aria-hidden />
}

/** When something happens or happened, in words. */
export const itemWhen = (i: Item) =>
  i.hasTime ? `${formatDay(i.at)}, ${formatTime(i.at)}` : formatDay(i.at)

export const itemWhenShort = (i: Item) =>
  i.state === 'now' && i.hasTime
    ? `Since ${formatTime(i.at)}`
    : i.hasTime
      ? `${formatShort(i.at)}, ${formatTime(i.at)}`
      : i.open
        ? daysLeftText(i.daysLeft)
        : formatDate(i.at)

/** One alert or date in a list. Opens its details. */
export function ItemRow({ item }: { item: Item }) {
  const { openItem } = useShell()
  return (
    <button type="button" className="item-row" onClick={() => openItem(item.id)}>
      <span className={`item-row__icon tone--${itemTone(item)}`}>
        <ItemIcon item={item} />
      </span>
      <span className="item-row__text">
        <span className="t-label wrap-any">{breakable(item.title)}</span>
        <span className="t-caption">{item.site.client.name}</span>
      </span>
      <span className="item-row__side">
        <span className="item-row__who t-caption">
          {item.assignees.length > 0 && <AvatarGroup people={item.assignees} />}
          <span>
            {item.assignees.length > 1 ? null : peopleNames(item.assignees)}
            {item.open && (
              <span className="item-row__taken">
                {item.takenBy ? `${item.takenBy.id === ME ? 'You’re' : `${personName(item.takenBy)} is`} on it` : 'Not seen yet'}
              </span>
            )}
          </span>
        </span>
        <span className="item-row__when t-caption">{itemWhenShort(item)}</span>
      </span>
    </button>
  )
}
