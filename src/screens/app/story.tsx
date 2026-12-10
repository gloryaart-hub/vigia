import { Bell, BellOff, CircleCheck, CloudOff, Hand, MapPin, RotateCw } from 'lucide-react'
import type { TimelineEntry } from '../../components/Timeline'
import { formatTime, peopleNames, type Item } from '../../data/agency'
import { ME, type Settings } from '../../data/model'

/** The story of a site that stopped loading, told check by check. */
export function storyOf(item: Item, channels: Settings['channels']): TimelineEntry[] {
  if (item.kind !== 'down') return []
  const at = (min: number) => formatTime(new Date(item.at.getTime() + min * 60_000))
  const first: TimelineEntry = { icon: <CloudOff />, title: 'It didn’t load', detail: 'First check, from Madrid', aside: at(0), tone: 'warning' }
  if (item.state === 'ruledOut') {
    return [
      first,
      { icon: <RotateCw />, title: 'We tried again', detail: 'It loaded fine', aside: at(1), tone: 'success' },
      { icon: <BellOff />, title: 'No alert sent', detail: 'It was a short glitch', aside: at(1) },
    ]
  }
  const by = ['in Vigía', ...(channels.email ? ['by email'] : []), ...(channels.slack ? ['on Slack'] : [])].join(', ')
  return [
    first,
    { icon: <RotateCw />, title: 'We tried again', detail: 'Still not loading', aside: at(1), tone: 'warning' },
    { icon: <MapPin />, title: 'We tried from Frankfurt', detail: 'It didn’t load there either', aside: at(3), tone: 'error' },
    { icon: <Bell />, title: item.assignees.length ? `${peopleNames(item.assignees)} got the alert` : 'Nobody was set to get the alert', detail: by.charAt(0).toUpperCase() + by.slice(1), aside: at(3), tone: 'primary' },
    ...(item.takenBy ? [{ icon: <Hand />, title: `${item.takenBy.id === ME ? 'You' : item.takenBy.name} said “I’m on it”`, detail: 'Everyone can see it' }] : []),
    ...(item.endedAt
      ? [{ icon: <CircleCheck />, title: 'It loads again', detail: 'Checked from 2 places', aside: formatTime(item.endedAt), tone: 'success' as const }]
      : []),
  ]
}
