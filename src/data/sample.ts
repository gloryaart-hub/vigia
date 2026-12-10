import type { Account, Assign, Client, ClientAddress, Person, RenewalMode } from './model'
import { ME } from './model'
import type { Cause } from './diagnosis'
import mePhoto from '../assets/people/me.jpg'
import marta from '../assets/people/marta.jpg'
import devon from '../assets/people/devon.jpg'
import sam from '../assets/people/sam.jpg'
import mia from '../assets/people/mia.jpg'
import leo from '../assets/people/leo.jpg'

/**
 * Sample agency for the demo. Everything is invented, and every date is counted
 * from today, so the calendar always looks alive.
 */

/** Test picture of the signed-in person. */
export const MY_PHOTO = mePhoto

/** Who signs in to the demo. Invented: the password opens nothing outside this computer. */
export const SAMPLE_USER: Account = { name: 'Jane Doe', agency: 'Northlight Agency', email: 'jane.doe@northlight.example' }
export const SAMPLE_PASSWORD = 'jane-demo-2026'

export const SAMPLE_PEOPLE: Person[] = [
  { id: 'marta', name: 'Marta Ruiz', email: 'marta@northlight.example', outside: false, role: '', photo: marta, sample: true },
  { id: 'leo', name: 'Leo Grant', email: 'leo@northlight.example', outside: false, role: '', photo: leo, sample: true },
  { id: 'devon', name: 'Devon Clarke', email: 'devon@codeshed.example', outside: true, role: 'Web developer', photo: devon, sample: true },
  { id: 'hostline', name: 'Sam Keller', email: 'sam@hostline.example', outside: true, role: 'Hosting company', photo: sam, sample: true },
  { id: 'priya', name: 'Mia Tanaka', email: 'mia@nimbuslaw.example', outside: true, role: 'The client', photo: mia, sample: true },
]

export const SAMPLE_CLIENTS: Client[] = [
  { id: 'harbor', name: 'Harbor Studio', sample: true },
  { id: 'costa', name: 'Costa Verde Hotels', sample: true },
  { id: 'bright', name: 'Brightside Dental', sample: true },
  { id: 'nimbus', name: 'Nimbus Law', sample: true },
  { id: 'olivo', name: 'Olivo Kitchen', sample: true },
  { id: 'peak', name: 'Peak Cycling', sample: true },
]

export const SAMPLE_ASSIGN: Record<string, Partial<Assign>> = {
  harbor: { down: ['devon', 'marta'], certificate: ['devon'], domain: ['marta'] },
  costa: { down: ['hostline', ME, 'leo', 'marta'], certificate: ['leo'], domain: [ME] },
  bright: { down: ['marta'], certificate: ['marta'], domain: ['marta', 'leo'] },
  nimbus: { down: ['devon', 'priya'], certificate: ['priya'], domain: ['priya'] },
  olivo: { down: [ME], certificate: [ME], domain: [ME] },
  peak: { down: ['devon', 'leo', ME], certificate: ['devon'], domain: [ME] },
}

/** Websites with their own people. */
export const SAMPLE_SITE_ASSIGN: Record<string, Partial<Assign>> = {
  'harbor-open': { down: ['marta'] },
  'costa-fwd': { down: [] },
  'olivo-shop': { down: [ME, 'leo'] },
}

const a = (clientId: string, id: string, kind: ClientAddress['kind'], value: string): ClientAddress => ({
  id,
  clientId,
  kind,
  value,
})

export const SAMPLE_ADDRESSES: ClientAddress[] = [
  a('harbor', 'harbor-main', 'main', 'harborstudio.example'),
  a('harbor', 'harbor-open', 'landing', 'openday.harborstudio.example'),
  a('costa', 'costa-main', 'main', 'costaverde.example'),
  a('costa', 'costa-wed', 'site', 'costaweddings.example'),
  a('costa', 'costa-winter', 'landing', 'winter.costaverde.example'),
  a('costa', 'costa-fwd', 'forward', 'cvhotels.example'),
  a('bright', 'bright-main', 'main', 'brightside.example'),
  a('bright', 'bright-imp', 'landing', 'newsmile.example'),
  a('bright', 'bright-fwd', 'forward', 'brightdental.example'),
  a('nimbus', 'nimbus-main', 'main', 'nimbuslaw.example'),
  a('olivo', 'olivo-main', 'main', 'olivokitchen.example'),
  a('olivo', 'olivo-page', 'landing', 'olivokitchen.example/menu'),
  a('olivo', 'olivo-shop', 'site', 'olivoshop.example'),
  a('peak', 'peak-main', 'main', 'peakcycling.example'),
  a('peak', 'peak-sale', 'landing', 'sale.peakcycling.example'),
]

/** Days from today, by host, and how it renews. */
export const SAMPLE_CERTIFICATE: Record<string, [days: number, mode: RenewalMode]> = {
  'harborstudio.example': [41, 'manual'],
  'openday.harborstudio.example': [3, 'auto'],
  'costaverde.example': [63, 'manual'],
  'costaweddings.example': [1, 'manual'],
  'winter.costaverde.example': [47, 'auto'],
  'cvhotels.example': [38, 'auto'],
  'brightside.example': [25, 'auto'],
  'newsmile.example': [70, 'auto'],
  'brightdental.example': [51, 'auto'],
  'nimbuslaw.example': [8, 'manual'],
  'olivokitchen.example': [19, 'auto'],
  'olivoshop.example': [52, 'manual'],
  'peakcycling.example': [34, 'auto'],
  'sale.peakcycling.example': [2, 'auto'],
}

/** Days from today, by domain. */
export const SAMPLE_DOMAIN: Record<string, number> = {
  'harborstudio.example': 12,
  'costaverde.example': 88,
  'costaweddings.example': 120,
  'cvhotels.example': 2,
  'brightside.example': 200,
  'newsmile.example': 6,
  'brightdental.example': 33,
  'nimbuslaw.example': 300,
  'olivokitchen.example': 150,
  'olivoshop.example': 20,
  'peakcycling.example': 55,
}

export interface SampleIncident {
  id: string
  siteId: string
  /** Minutes before now when it started, for something happening today. */
  minutesAgo?: number
  /** Days before today, with a time. */
  daysAgo?: number
  time?: string
  /** How long it lasted. null: still going on. */
  minutes: number | null
  /** It loaded again before we alerted anyone. */
  falseAlarm?: boolean
  /** What the diagnosis says. */
  cause?: Cause
}

export const SAMPLE_INCIDENTS: SampleIncident[] = [
  { id: 'i-harbor', siteId: 'harbor-main', minutesAgo: 24, minutes: null, cause: 'cloudflare' },
  { id: 'i-nimbus', siteId: 'nimbus-main', daysAgo: 1, time: '11:20', minutes: 1, falseAlarm: true },
  { id: 'i-fwd', siteId: 'bright-fwd', daysAgo: 1, time: '16:05', minutes: 62, cause: 'redirect' },
  { id: 'i-costa', siteId: 'costa-main', daysAgo: 2, time: '09:14', minutes: 18, cause: 'error' },
  { id: 'i-olivo', siteId: 'olivo-main', daysAgo: 3, time: '03:12', minutes: 2, falseAlarm: true },
  { id: 'i-peak', siteId: 'peak-main', daysAgo: 4, time: '21:40', minutes: 47, cause: 'silent' },
  { id: 'i-wed', siteId: 'costa-wed', daysAgo: 5, time: '08:31', minutes: 1, falseAlarm: true },
  { id: 'i-shop', siteId: 'olivo-shop', daysAgo: 9, time: '14:02', minutes: 130, cause: 'domain' },
  { id: 'i-bright', siteId: 'bright-main', daysAgo: 12, time: '06:48', minutes: 8, cause: 'certificate' },
  { id: 'i-sale', siteId: 'peak-sale', daysAgo: 16, time: '12:10', minutes: 1, falseAlarm: true },
  { id: 'i-harbor2', siteId: 'harbor-main', daysAgo: 23, time: '19:25', minutes: 33, cause: 'unknown' },
  { id: 'i-winter', siteId: 'costa-winter', daysAgo: 29, time: '10:05', minutes: 1, falseAlarm: true },
  { id: 'i-nimbus2', siteId: 'nimbus-main', daysAgo: 34, time: '02:38', minutes: 26, cause: 'silent' },
  { id: 'i-page', siteId: 'olivo-page', daysAgo: 41, time: '13:50', minutes: 12, cause: 'error' },
  { id: 'i-costa2', siteId: 'costa-main', daysAgo: 47, time: '22:07', minutes: 1, falseAlarm: true },
  { id: 'i-imp', siteId: 'bright-imp', daysAgo: 52, time: '17:31', minutes: 74, cause: 'certificate' },
  { id: 'i-peak2', siteId: 'peak-main', daysAgo: 58, time: '09:41', minutes: 23, cause: 'cloudflare' },
  { id: 'i-open', siteId: 'harbor-open', daysAgo: 66, time: '18:30', minutes: 2, falseAlarm: true },
  { id: 'i-shop2', siteId: 'olivo-shop', daysAgo: 73, time: '05:15', minutes: 41, cause: 'error' },
  { id: 'i-harbor3', siteId: 'harbor-main', daysAgo: 80, time: '11:02', minutes: 9, cause: 'silent' },
]

/** A site being double-checked when the app opens. It turns out to be a false alarm. */
export const SAMPLE_VERIFYING = { siteId: 'peak-sale', seconds: 60 }
