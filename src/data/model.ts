/**
 * Data model for the demo.
 *
 * One client can have many web addresses, related in different ways:
 *   main     the main website
 *   site     another website of the same client (a different business line)
 *   landing  a campaign page: own domain, part of the main domain
 *            (promo.client.com) or a page inside it (client.com/summer)
 *   forward  an address that only sends visitors to the main website
 */
export type AddressKind = 'main' | 'site' | 'landing' | 'forward'

export interface WatchedAddress {
  id: string
  kind: AddressKind
  /** What the person typed. Use parseAddress() to read it. */
  value: string
}

export interface Client {
  id: string
  name: string
  sample?: boolean
}

export interface ClientAddress extends WatchedAddress {
  clientId: string
  /** When it was added, so the first check can be shown. */
  addedAt?: number
}

export type AlertKind = 'down' | 'certificate' | 'domain'
export type Sureness = 'quick' | 'balanced' | 'careful'
/** Who gets each kind of alert. Can be several people, or nobody. */
export type Assign = Record<AlertKind, string[]>

/** Some certificates renew on their own. The others need someone to do it. */
export type RenewalMode = 'auto' | 'manual'

export interface Person {
  id: string
  name: string
  email: string
  outside: boolean
  role: string
  photo?: string
  sample?: boolean
}

/** What the setup asks for: one client, their addresses, and how to be alerted. */
export interface Draft {
  client: string
  addresses: WatchedAddress[]
  /** Furthest step reached, so the timeline knows what can be opened. */
  reached: number
}

/** Agency-wide preferences. */
export interface Settings {
  watch: {
    down: { on: boolean; every: string; sureness: Sureness }
    certificate: { on: boolean; days: number[] }
    domain: { on: boolean; days: number[] }
  }
  assign: Assign
  channels: { email: boolean; slack: boolean; teams: boolean; text: boolean }
  phone: string
  quiet: { on: boolean; from: string; to: string; letDown: boolean }
}

export interface Account {
  name: string
  /** Only the sample person has one. */
  agency?: string
  email: string
}

export const ME = 'me'

export const newDraft = (): Draft => ({
  client: '',
  addresses: [{ id: 'main', kind: 'main', value: '' }],
  reached: 0,
})

export const newSettings = (): Settings => ({
  watch: {
    down: { on: true, every: '5', sureness: 'balanced' },
    certificate: { on: true, days: [14, 7, 1] },
    domain: { on: true, days: [30, 14, 7] },
  },
  assign: { down: [ME], certificate: [ME], domain: [ME] },
  channels: { email: true, slack: false, teams: false, text: false },
  phone: '',
  quiet: { on: false, from: '22:00', to: '08:00', letDown: true },
})
export const ALERT_LABEL: Record<AlertKind, string> = {
  down: 'Site not loading',
  certificate: 'Security certificate',
  domain: 'Domain renewal',
}

export const ALERT_KINDS: AlertKind[] = ['down', 'certificate', 'domain']

export const KIND_LABEL: Record<AddressKind, string> = {
  main: 'Main website',
  site: 'Another website',
  landing: 'Ad landing page',
  forward: 'Address that forwards',
}

export interface CheckStep {
  title: string
  detail: string
}

export const SURENESS: Record<
  Sureness,
  { label: string; detail: string; checks: number; time: string; steps: CheckStep[] }
> = {
  quick: {
    label: 'Quick',
    detail: 'Alerts you in about 1 minute. You may get a few false alarms.',
    checks: 2,
    time: 'about 1 minute',
    steps: [
      { title: 'The site doesn’t load', detail: 'We don’t alert anyone yet' },
      { title: 'We try again after 30 seconds', detail: 'If it loads, we stop here' },
    ],
  },
  balanced: {
    label: 'Balanced',
    detail: 'Alerts you in about 3 minutes. Filters out most false alarms.',
    checks: 3,
    time: 'about 3 minutes',
    steps: [
      { title: 'The site doesn’t load', detail: 'We don’t alert anyone yet' },
      { title: 'We try again after 1 minute', detail: 'If it loads, we stop here' },
      { title: 'We try from another country', detail: 'To rule out a local connection problem' },
    ],
  },
  careful: {
    label: 'Careful',
    detail: 'Alerts you in about 10 minutes, only when there’s no doubt.',
    checks: 5,
    time: 'about 10 minutes',
    steps: [
      { title: 'The site doesn’t load', detail: 'We don’t alert anyone yet' },
      { title: 'We try again after 1 minute', detail: 'If it loads, we stop here' },
      { title: 'We try from another country', detail: 'To rule out a local connection problem' },
      { title: 'We try from a third country', detail: 'All three places have to agree' },
      { title: 'We wait 5 minutes and try once more', detail: 'To rule out a quick restart' },
    ],
  },
}

/* ---------- Web addresses ---------- */

// Endings made of two parts, so "client.co.uk" counts as one domain.
const TWO_PART_ENDINGS = new Set(
  'co.uk org.uk me.uk com.es org.es nom.es com.mx com.ar com.br com.co com.pe com.ve com.au net.au com.pt co.nz co.za co.jp co.in com.tr'.split(
    ' ',
  ),
)

export interface ParsedAddress {
  host: string
  path: string
  /** Host plus path, the way we show it. */
  label: string
  /** The part that is bought and renewed: client.com */
  domain: string
}

export function parseAddress(raw: string): { ok: ParsedAddress } | { error: string } {
  const text = raw.trim().toLowerCase()
  if (!text) return { error: 'Enter the website address.' }
  if (/\s/.test(text)) return { error: 'A website address can’t have spaces.' }
  if (text.includes('@')) return { error: 'That looks like an email. Enter a website, like client.com.' }

  const bare = text.replace(/^[a-z]+:\/\//, '').replace(/[?#].*$/, '')
  const slash = bare.indexOf('/')
  const hostRaw = (slash === -1 ? bare : bare.slice(0, slash)).replace(/\.$/, '')
  const path = slash === -1 ? '' : bare.slice(slash).replace(/\/+$/, '')
  const host = hostRaw.replace(/^www\./, '')

  if (!host.includes('.')) return { error: 'Add the ending too, like .com or .es.' }
  const parts = host.split('.')
  const validPart = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u
  const ending = parts[parts.length - 1]
  if (!parts.every((p) => validPart.test(p)) || !/^(?:\p{L}{2,}|xn--[a-z0-9-]+)$/u.test(ending)) {
    return { error: 'Check the spelling. It should look like client.com.' }
  }

  const take = parts.length > 2 && TWO_PART_ENDINGS.has(parts.slice(-2).join('.')) ? 3 : 2
  return { ok: { host, path, label: host + path, domain: parts.slice(-take).join('.') } }
}

export const addressLabel = (value: string) => {
  const p = parseAddress(value)
  return 'ok' in p ? p.ok.label : value.trim()
}

/** Plain-language note about how an address relates to the main website. */
export function relationNote(kind: AddressKind, value: string, mainValue: string): string | null {
  const own = parseAddress(value)
  const main = parseAddress(mainValue)
  if (!('ok' in own) || !('ok' in main)) return null
  if (kind === 'forward') return `We’ll check that it still takes visitors to ${main.ok.label}.`
  if (own.ok.host === main.ok.host) {
    return `A page inside ${main.ok.host}. It shares its certificate and renewal date.`
  }
  if (own.ok.domain === main.ok.domain) {
    return `Part of ${main.ok.domain}, so it shares its renewal date.`
  }
  return 'It has its own renewal date. We’ll keep track of it too.'
}

/* ---------- Sample results (nothing is really checked in this demo) ---------- */

export const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000)

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export interface SampleResult {
  loads: boolean
  certificateUntil: Date
  domainUntil: Date
  /** Cloudflare: someone has to renew it there. */
  certificateMode: RenewalMode
}

export function sampleResult(address: ParsedAddress): SampleResult {
  const h = hash(address.host)
  return {
    loads: !address.host.includes('offline'),
    certificateUntil: inDays(20 + (h % 65)),
    domainUntil: inDays(45 + (hash(address.domain) % 290)),
    certificateMode: h % 3 === 0 ? 'manual' : 'auto',
  }
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || '?'

export const newId = () => Math.random().toString(36).slice(2, 9)

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export const joinList = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

/** Two entries are the same address when host and path match. */
export const sameAddress = (a: string, b: string) => {
  const pa = parseAddress(a)
  const pb = parseAddress(b)
  return 'ok' in pa && 'ok' in pb && pa.ok.label === pb.ok.label
}
