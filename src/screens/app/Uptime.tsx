import { useMemo } from 'react'
import UptimeCard, { type Incident, type UptimeService } from '@/components/kokonutui/uptime-card'
import { addDays, daysBetween, formatLength, startOfDay, useAgency, type Item, type Site } from '../../data/agency'
import { plural } from '../../data/model'
import { useStore } from '../../data/store'
import { useShell } from './AppShell'
import { storyOf } from './story'

const DAYS = 90

/** Rounded down: 100% is only for never down. */
const percent = (share: number) => `${share >= 1 ? '100' : (Math.floor(Math.max(0, share) * 10_000) / 100).toFixed(2)}%`

/** How a group of websites has loaded, day by day: one website, or all of them. */
function useServices(groups: { id: string; name: string; sites: Site[] }[]) {
  const { now, items } = useAgency()
  const { allAddresses, settings } = useStore()
  return useMemo(() => {
    const first = startOfDay(addDays(now, 1 - DAYS))
    return groups.map(({ id, name, sites }): UptimeService & { downs: Item[] } => {
      const ids = new Set(sites.map((s) => s.id))
      const downs = items.filter((i) => i.kind === 'down' && ids.has(i.site.id) && i.at >= first)
      const missingOf = (s: Site) => {
        const since = allAddresses.find((a) => a.id === s.id)?.addedAt
        return since ? Math.min(DAYS - 1, Math.max(0, daysBetween(first, new Date(since)))) : 0
      }
      const incidents: Record<number, Incident[]> = {}
      for (const i of [...downs].sort((a, b) => a.at.getTime() - b.at.getTime())) {
        const minutes = ((i.endedAt ?? now).getTime() - i.at.getTime()) / 60_000
        ;(incidents[daysBetween(first, i.at)] ??= []).push({
          id: i.id,
          name: i.site.label,
          title: i.state === 'now' ? 'Not loading' : i.state === 'ruledOut' ? 'False alarm' : 'Stopped loading',
          status: i.state === 'ruledOut' ? 'glitch' : 'down',
          ongoing: i.state === 'now',
          length: i.state === 'ruledOut' ? 'nobody was alerted' : formatLength(minutes),
          updates: storyOf(i, settings.channels).map((e) => ({ time: e.aside, label: e.title, note: e.detail })),
        })
      }
      const tracked = sites.reduce((n, s) => n + (DAYS - missingOf(s)) * 1440, 0)
      const lost = downs
        .filter((i) => i.state !== 'ruledOut')
        .reduce((n, i) => n + ((i.endedAt ?? now).getTime() - i.at.getTime()) / 60_000, 0)
      const missing = Math.min(...sites.map(missingOf))
      return {
        id,
        name,
        uptime: missing >= DAYS - 1 && !lost ? 'Just added' : `Up ${percent(1 - lost / tracked)} of the time`,
        incidents,
        missing,
        downs,
      }
    })
  }, [groups, items, now, allAddresses, settings.channels])
}

/** All the websites in one row, to go above their list. */
export function AgencyUptime() {
  const { now, sites } = useAgency()
  const { openItem } = useShell()
  const groups = useMemo(
    () => [{ id: 'all', name: `Last ${DAYS} days`, sites: sites.filter((s) => s.status !== 'paused') }],
    [sites],
  )
  const services = useServices(groups)
  if (!groups[0].sites.length) return null
  return <UptimeCard bare title={`All websites, last ${DAYS} days`} services={services} days={DAYS} end={now} onOpen={openItem} />
}

export function SiteUptime({ site }: { site: Site }) {
  const { now } = useAgency()
  const { openItem } = useShell()
  const groups = useMemo(() => [{ id: site.id, name: site.label, sites: [site] }], [site])
  const services = useServices(groups)
  const { downs } = services[0]
  const real = downs.filter((i) => i.state !== 'ruledOut')
  const glitches = downs.length - real.length
  const minutes = real.reduce((n, i) => n + ((i.endedAt ?? now).getTime() - i.at.getTime()) / 60_000, 0)
  return (
    <UptimeCard
      title={`Last ${DAYS} days`}
      intro={`${real.length ? `Down ${plural(real.length, 'time', 'times')}, ${formatLength(minutes)} in all` : 'Never down'}${
        glitches ? `. ${plural(glitches, 'false alarm', 'false alarms')} ruled out` : ''
      }.`}
      services={services}
      days={DAYS}
      end={now}
      onOpen={openItem}
    />
  )
}
