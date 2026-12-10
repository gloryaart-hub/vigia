import { Bell, CalendarClock, CloudOff, LockKeyhole, MapPin, RotateCw } from 'lucide-react'
import { Alert, Divider } from './Feedback'
import { Dropdown } from './Dropdown'
import { HintText } from './Field'
import { RadioCards, SwitchRow, TagGroup } from './Choice'
import { Timeline } from './Timeline'
import { ALERT_KINDS, SURENESS, plural, type Settings, type Sureness } from '../data/model'
import { useStore } from '../data/store'

const EVERY = [
  { value: '1', label: 'Every minute' },
  { value: '5', label: 'Every 5 minutes' },
  { value: '15', label: 'Every 15 minutes' },
  { value: '60', label: 'Every hour' },
]

const days = (list: number[]) => list.map((n) => ({ value: n, label: plural(n, 'day', 'days') }))
const CERTIFICATE_DAYS = days([30, 14, 7, 3, 1])
const DOMAIN_DAYS = days([60, 30, 14, 7, 1])

const stepIcon = (title: string, i: number) =>
  i === 0 ? <CloudOff /> : title.includes('country') ? <MapPin /> : <RotateCw />

type Watch = Settings['watch']

/** What to watch, and how sure to be before alerting. Saves as it changes. */
export function WatchSettings() {
  const { settings, updateSettings } = useStore()
  const { down, certificate, domain } = settings.watch
  const how = SURENESS[down.sureness]

  const set = <K extends keyof Watch>(kind: K, change: Partial<Watch[K]>) =>
    updateSettings((s) => ({ ...s, watch: { ...s.watch, [kind]: { ...s.watch[kind], ...change } } }))

  const noReminder = (
    <HintText type="error">Choose at least one. Without reminders, nobody gets this alert.</HintText>
  )

  return (
    <div className="rows">
      {!ALERT_KINDS.some((k) => settings.watch[k].on) && (
        <Alert status="warning" title="Vigía isn’t watching anything">
          Turn on at least one, so you find out when something goes wrong.
        </Alert>
      )}
      <SwitchRow
        icon={<CloudOff />}
        title="A site stops loading"
        detail="Visitors can’t open the website."
        checked={down.on}
        onChange={(on) => set('down', { on })}
      >
        <Dropdown
          className="field-short"
          label="How often we check"
          value={down.every}
          options={EVERY}
          onChange={(every) => set('down', { every })}
        />
        <RadioCards
          legend="How sure should we be before alerting?"
          value={down.sureness}
          onChange={(v) => set('down', { sureness: v as Sureness })}
          options={(Object.keys(SURENESS) as Sureness[]).map((k) => ({
            value: k,
            label: SURENESS[k].label,
            detail: SURENESS[k].detail,
            note: k === 'balanced' ? 'suggested' : undefined,
          }))}
        />
        <div className="box" aria-live="polite">
          <Timeline
            key={down.sureness}
            label="What happens before an alert"
            entries={[
              ...how.steps.map((s, i) => ({ icon: stepIcon(s.title, i), title: s.title, detail: s.detail })),
              {
                icon: <Bell />,
                title: 'We send the alert',
                detail: `After ${how.checks} checks, ${how.time} after the first one`,
                tone: 'primary' as const,
              },
            ]}
          />
        </div>
      </SwitchRow>
      <Divider />
      <SwitchRow
        icon={<LockKeyhole />}
        title="A security certificate is about to run out"
        detail="It’s the padlock in the browser (also called SSL). Without it, visitors see a “Not secure” warning."
        checked={certificate.on}
        onChange={(on) => set('certificate', { on })}
      >
        <TagGroup
          legend="Remind us this long before"
          values={certificate.days}
          options={CERTIFICATE_DAYS}
          onChange={(v) => set('certificate', { days: v })}
          error={certificate.days.length ? undefined : noReminder}
        />
      </SwitchRow>
      <Divider />
      <SwitchRow
        icon={<CalendarClock />}
        title="A domain needs to be renewed"
        detail="The domain is the name people type, like client.com. If nobody renews it, the website and its email stop working."
        checked={domain.on}
        onChange={(on) => set('domain', { on })}
      >
        <TagGroup
          legend="Remind us this long before"
          values={domain.days}
          options={DOMAIN_DAYS}
          onChange={(v) => set('domain', { days: v })}
          error={domain.days.length ? undefined : noReminder}
        />
      </SwitchRow>
    </div>
  )
}
