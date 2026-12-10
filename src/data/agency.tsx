import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ME,
  hash,
  joinList,
  parseAddress,
  plural,
  sampleResult,
  type AddressKind,
  type AlertKind,
  type Client,
  type ParsedAddress,
  type Person,
  type RenewalMode,
} from './model'
import { CAUSES, type Cause } from './diagnosis'
import {
  SAMPLE_CERTIFICATE,
  SAMPLE_DOMAIN,
  SAMPLE_INCIDENTS,
  SAMPLE_VERIFYING,
  type SampleIncident,
} from './sample'
import { useStore } from './store'

/* ---------- Dates ---------- */

const DAY = 86_400_000
const MINUTE = 60_000

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime()
/** Weeks start on Monday. */
export const startOfWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7))
export const daysBetween = (from: Date, to: Date) =>
  Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY)

export const formatTime = (d: Date) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const formatDay = (d: Date) =>
  d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
export const formatShort = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export const formatLength = (minutes: number) => {
  const m = Math.max(1, Math.round(minutes))
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`
}

export const daysLeftText = (n: number) =>
  n < -1 ? `${-n} days ago` : n === -1 ? 'yesterday' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`

/** For lists: beyond a month, the exact day doesn't help. Rounded down, so it never promises extra time. */
export const dueText = (n: number) => {
  if (n <= 30) return daysLeftText(n)
  if (n >= 365) return Math.floor(n / 365) === 1 ? 'in 1 year' : `in ${Math.floor(n / 365)} years`
  return `in ${plural(Math.max(1, Math.floor(n / 30.44)), 'month', 'months')}`
}

/* ---------- Sites ---------- */

export type SiteStatus = 'ok' | 'checking' | 'verifying' | 'down' | 'paused'

export interface Site {
  id: string
  clientId: string
  client: Client
  kind: AddressKind
  label: string
  address: ParsedAddress
  status: SiteStatus
  certificateUntil: Date
  domainUntil: Date
  certificate: {
    mode: RenewalMode
    /** Where it is renewed. */
    by: string
    /** It should have renewed on its own by now. */
    late: boolean
  }
  /** Where the domain was bought. */
  boughtAt: string
  /** The main website of the same client, if this is not it. */
  main: Site | null
}

/* ---------- What happens, and when ---------- */

/**
 * now      needs someone right away: a site is down, or a date has passed
 * soon     a date in the next 7 days
 * later    a date further away
 * auto     a certificate that should renew on its own: nobody has to do anything
 * solved   it was a problem and it is over
 * ruledOut it looked like a problem, we checked, and nobody was alerted
 */
export type ItemState = 'now' | 'soon' | 'later' | 'auto' | 'solved' | 'ruledOut'

export interface Item {
  id: string
  kind: AlertKind
  state: ItemState
  /** True once an alert has been sent and it is not solved. */
  open: boolean
  site: Site
  at: Date
  endedAt?: Date
  /** Only for down items: when the problem started has a time worth showing. */
  hasTime: boolean
  /** Two or three words for the calendar. */
  short: string
  title: string
  detail: string
  todo?: string
  /** Can be several people, or nobody. */
  assignees: Person[]
  /** Who said "I'm on it". */
  takenBy?: Person
  /** Only for sites that stopped loading. */
  cause?: Cause
  /** Other addresses that depend on this domain. */
  affects?: Site[]
  daysLeft: number
  /** Key to mark a renewal as done. */
  renewKey?: string
}

interface Agency {
  now: Date
  sites: Site[]
  items: Item[]
  open: Item[]
  siteById: (id: string) => Site | undefined
  itemById: (id: string) => Item | undefined
}

const Ctx = createContext<Agency | null>(null)
const SESSION_START = Date.now()
/** Sites show "Checking" for a moment after they are added. */
const FIRST_CHECK = 5_000
/** A certificate that renews on its own and still hasn't, this many days before, is a problem. */
const LATE = 2
const REGISTRARS = ['Namecheap', 'Gandi', 'IONOS']

function incidentStart(i: SampleIncident, now: Date, sessionStart: number) {
  if (i.minutesAgo !== undefined) return new Date(sessionStart - i.minutesAgo * MINUTE)
  const [h, m] = (i.time ?? '12:00').split(':').map(Number)
  const d = addDays(now, -(i.daysAgo ?? 0))
  d.setHours(h, m)
  return d
}

const stateOrder: Record<ItemState, number> = { now: 0, soon: 1, later: 2, auto: 3, solved: 4, ruledOut: 5 }
export const byUrgency = (a: Item, b: Item) =>
  stateOrder[a.state] - stateOrder[b.state] || a.at.getTime() - b.at.getTime()

export function AgencyProvider({ children }: { children: ReactNode }) {
  const store = useStore()
  const { allAddresses, allClients, assignForSite, certificateModes, everyone, paused, renewed, alerts, settings, sample } = store
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 5_000)
    return () => clearInterval(t)
  }, [])

  // Finishes the first check without waiting for the next tick.
  useEffect(() => {
    const newest = Math.max(0, ...allAddresses.map((a) => a.addedAt ?? 0))
    const left = newest + FIRST_CHECK - Date.now()
    setNow(new Date())
    if (left <= 0) return
    const t = setTimeout(() => setNow(new Date()), left + 50)
    return () => clearTimeout(t)
  }, [allAddresses])

  const value = useMemo<Agency>(() => {
    const people = (ids: string[]) => ids.flatMap((id) => everyone.find((p) => p.id === id) ?? [])
    const sinceStart = now.getTime() - SESSION_START
    const verifying = sample && sinceStart < SAMPLE_VERIFYING.seconds * 1000

    /* Sites */
    const sites: Site[] = []
    for (const a of allAddresses) {
      const client = allClients.find((c) => c.id === a.clientId)
      const parsed = parseAddress(a.value)
      if (!client || !('ok' in parsed)) continue
      const address = parsed.ok
      const found = sampleResult(address)
      const certificateKey = `certificate:${address.host}`
      const domainKey = `domain:${address.domain}`
      const known = client.sample ? SAMPLE_CERTIFICATE[address.host] : undefined
      const certificateEnds = known ? addDays(now, known[0]) : startOfDay(found.certificateUntil)
      const certificateUntil = renewed[certificateKey] ? addDays(certificateEnds, 90) : certificateEnds
      const guessed = known?.[1] ?? found.certificateMode
      const mode = certificateModes[address.host] ?? guessed
      const domain =
        client.sample && address.domain in SAMPLE_DOMAIN
          ? addDays(now, SAMPLE_DOMAIN[address.domain])
          : startOfDay(found.domainUntil)
      const status: SiteStatus = paused.includes(a.id)
        ? 'paused'
        : a.addedAt && now.getTime() - a.addedAt < FIRST_CHECK
          ? 'checking'
          : !client.sample && !found.loads
            ? 'down'
            : verifying && a.id === SAMPLE_VERIFYING.siteId
              ? 'verifying'
              : 'ok'
      sites.push({
        id: a.id,
        clientId: client.id,
        client,
        kind: a.kind,
        label: address.label,
        address,
        status,
        certificateUntil,
        certificate: {
          mode,
          by: guessed === 'manual' ? 'Cloudflare' : 'the hosting company',
          late: mode === 'auto' && daysBetween(now, certificateUntil) <= LATE,
        },
        boughtAt: REGISTRARS[hash(address.domain) % REGISTRARS.length],
        domainUntil: renewed[domainKey] ? addDays(domain, 365) : domain,
        main: null,
      })
    }
    for (const s of sites) {
      if (s.kind !== 'main') s.main = sites.find((m) => m.clientId === s.clientId && m.kind === 'main') ?? null
    }

    const items: Item[] = []
    const base = (id: string, kind: AlertKind, site: Site) => ({
      id,
      kind,
      site,
      assignees: people(alerts[id]?.assignees ?? assignForSite(site.id, site.clientId)[kind]),
      takenBy: people([alerts[id]?.takenBy ?? ''])[0],
    })

    /* Sites that stopped loading */
    const addDown = (id: string, site: Site, at: Date, minutes: number | null, falseAlarm: boolean, cause?: Cause) => {
      if (site.status === 'paused' && minutes === null) return
      const solvedAt = alerts[id]?.solvedAt
      const endedAt = minutes !== null ? new Date(at.getTime() + minutes * MINUTE) : solvedAt ? new Date(solvedAt) : undefined
      const ongoing = !endedAt
      if (ongoing && !settings.watch.down.on) return
      if (ongoing) site.status = 'down'
      const length = formatLength(((endedAt ?? now).getTime() - at.getTime()) / MINUTE)
      const forward = site.kind === 'forward'
      const broke = forward ? `stopped taking visitors to ${site.main?.label ?? 'the main website'}` : 'stopped loading'
      items.push({
        ...base(id, 'down', site),
        cause: falseAlarm ? undefined : (cause ?? CAUSES[hash(site.address.host) % CAUSES.length]),
        state: ongoing ? 'now' : falseAlarm ? 'ruledOut' : 'solved',
        open: ongoing,
        at,
        endedAt,
        hasTime: true,
        daysLeft: daysBetween(now, at),
        short: ongoing ? 'Not loading' : falseAlarm ? 'False alarm' : `Was down ${length}`,
        title: ongoing
          ? `${site.label} isn’t loading`
          : falseAlarm
            ? `${site.label} had a short glitch`
            : `${site.label} ${broke} for ${length}`,
        detail: ongoing
          ? `Visitors can’t open it. It stopped loading ${length} ago.`
          : falseAlarm
            ? 'It didn’t load once, then it was fine. Nobody was interrupted.'
            : `It’s working again since ${formatTime(endedAt!)}.`,
        todo: ongoing
          ? 'Contact whoever looks after the website, usually the hosting company or the developer. Send them this page.'
          : undefined,
      })
    }

    if (sample) {
      for (const i of SAMPLE_INCIDENTS) {
        const site = sites.find((s) => s.id === i.siteId)
        if (site) addDown(i.id, site, incidentStart(i, now, SESSION_START), i.minutes, Boolean(i.falseAlarm), i.cause)
      }
      const checked = sites.find((s) => s.id === SAMPLE_VERIFYING.siteId)
      if (checked && !verifying) addDown('i-verified', checked, new Date(SESSION_START), 1, true)
    }
    for (const s of sites) {
      const addedAt = allAddresses.find((a) => a.id === s.id)?.addedAt
      if (!s.client.sample && s.status === 'down') {
        s.status = 'ok'
        addDown(`d-${s.id}`, s, new Date(addedAt ?? SESSION_START), null, false)
      }
    }

    /* Dates to keep an eye on. Addresses that share a certificate or a domain count once. */
    const seen = new Set<string>()
    const addDate = (kind: 'certificate' | 'domain', site: Site, name: string, due: Date) => {
      const { mode, by, late } = site.certificate
      const auto = kind === 'certificate' && mode === 'auto'
      const key = `${kind}:${name}`
      if (seen.has(key) || !settings.watch[kind].on) return
      seen.add(key)
      const id = `${key}:${site.clientId}`
      const solvedAt = renewed[key]
      const common = {
        ...base(id, kind, site),
        hasTime: false,
        renewKey: key,
        affects:
          kind === 'domain'
            ? sites.filter(
                (s) =>
                  s.id !== site.id &&
                  (s.address.domain === name || (s.kind === 'forward' && s.main?.address.domain === name)),
              )
            : undefined,
      }
      if (solvedAt) {
        const at = new Date(solvedAt)
        items.push({
          ...common,
          state: 'solved',
          open: false,
          at,
          endedAt: at,
          daysLeft: daysBetween(now, at),
          short: kind === 'domain' ? 'Domain renewed' : 'Certificate renewed',
          title: kind === 'domain' ? `The domain ${name} was renewed` : `The certificate of ${name} was renewed`,
          detail: `The next date is ${due.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`,
        })
        // The next date is an item of its own.
      }
      const daysLeft = daysBetween(now, due)
      const past = daysLeft < 0
      const fine = auto && !late
      const state: ItemState = past ? 'now' : fine ? 'auto' : daysLeft <= 7 ? 'soon' : 'later'
      const when = daysLeftText(daysLeft)
      const words =
        kind === 'domain'
          ? {
              short: 'Renew domain',
              title: `The domain ${name} ${past ? 'had to be renewed' : 'needs to be renewed'} ${when}`,
              detail: 'If nobody renews it, the website and its email stop working, and someone else could buy the name.',
              todo: `Renew it at ${site.boughtAt}, where the domain was bought.`,
            }
          : fine
            ? {
                short: 'Renews on its own',
                title: `The certificate of ${name} should renew on its own`,
                detail: `The current one ends ${when}. If it hasn’t renewed ${LATE} days before, we’ll alert someone.`,
              }
            : auto
              ? {
                  short: 'Didn’t renew',
                  title: `The certificate of ${name} should have renewed on its own`,
                  detail: `It hasn’t, and it ${past ? 'ended' : 'ends'} ${when}. Without it, visitors see a “Not secure” warning.`,
                  todo: 'Ask the hosting company why the automatic renewal didn’t work.',
                }
              : {
                  short: 'Renew certificate',
                  title: `The certificate of ${name} ${past ? 'ran out' : 'runs out'} ${when}`,
                  detail: 'It’s the padlock in the browser (also called SSL). It doesn’t renew on its own, and without it visitors see a “Not secure” warning.',
                  todo:
                    by === 'Cloudflare'
                      ? 'Renew it in Cloudflare, in the section called SSL/TLS. The hosting company can’t do it from their side.'
                      : 'Ask the hosting company or the developer to renew it.',
                }
      items.push({
        ...common,
        ...words,
        id: solvedAt ? `${id}:next` : id,
        takenBy: solvedAt ? undefined : common.takenBy,
        renewKey: solvedAt ? undefined : key,
        state,
        open: !solvedAt && (auto ? late : daysLeft <= Math.max(0, ...settings.watch[kind].days)),
        at: due,
        daysLeft,
      })
    }
    for (const s of sites) {
      if (s.status === 'paused' || s.status === 'checking') continue
      addDate('certificate', s, s.address.host, s.certificateUntil)
      addDate('domain', s, s.address.domain, s.domainUntil)
    }

    const open = items.filter((i) => i.open).sort(byUrgency)
    return {
      now,
      sites,
      items,
      open,
      siteById: (id) => sites.find((s) => s.id === id),
      itemById: (id) => items.find((i) => i.id === id),
    }
  }, [now, allAddresses, allClients, assignForSite, certificateModes, everyone, paused, renewed, alerts, settings, sample])

  return <Ctx value={value}>{children}</Ctx>
}

export function useAgency() {
  const a = useContext(Ctx)
  if (!a) throw new Error('useAgency must be used inside AgencyProvider')
  return a
}

export const personName = (p: Person) => (p.id === ME ? 'You' : p.name)

/** You first, so names and photos go in the same order. */
export const youFirst = <T extends { id: string }>(list: T[]) =>
  [...list].sort((a, b) => Number(b.id === ME) - Number(a.id === ME))

/** "You, Marta Ruiz and Leo Grant", or "Nobody". `short` uses first names when there are several. */
export const peopleNames = (list: Person[], short = false) =>
  list.length
    ? joinList(youFirst(list).map((p) => (short && list.length > 1 ? personName(p).split(' ')[0] : personName(p))))
    : 'Nobody'

export const describePerson = (p: Person) =>
  p.id === ME ? 'You' : p.outside ? `Outside the agency, ${p.role.toLowerCase()}` : 'At the agency'

export const countText = (n: number) => plural(n, 'address', 'addresses')
