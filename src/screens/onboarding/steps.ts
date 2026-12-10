import { addressErrors } from '../../components/AddressFields'
import { plural, type Draft } from '../../data/model'

export const STEPS = [
  { slug: 'website', title: 'Add a website', hint: 'The client and their addresses' },
  { slug: 'alerts', title: 'How to alert you', hint: 'Email, Slack and more' },
] as const

/** First step with something missing. Later steps stay closed until it is fixed. */
export const firstUnfinished = (d: Draft) =>
  !d.client.trim() || Object.keys(addressErrors(d.addresses)).length ? 0 : STEPS.length - 1

/** What the timeline shows under a finished step. */
export const websiteSummary = (d: Draft) => `${d.client.trim()}, ${plural(d.addresses.length, 'address', 'addresses')}`
