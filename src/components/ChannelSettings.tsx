import { useEffect, useState } from 'react'
import { AppWindow, Hash, LockKeyhole, Mail, MessageSquareText, MoonStar, Users } from 'lucide-react'
import { Checkbox, SwitchRow } from './Choice'
import { Dropdown } from './Dropdown'
import { Field, HintText } from './Field'
import { Alert, Divider, StatusIndicator } from './Feedback'
import { ALERT_KINDS, joinList, type Settings } from '../data/model'
import { useStore } from '../data/store'

const HOURS = Array.from({ length: 24 }, (_, h) => {
  const value = `${String(h).padStart(2, '0')}:00`
  return { value, label: value }
})

const phoneOk = (s: string) => /^\+?[\d\s().-]+$/.test(s.trim()) && s.replace(/\D/g, '').length >= 8

/** What is missing in the channels, if anything. */
export function channelErrors(s: Settings) {
  return {
    phone: s.channels.text && s.watch.down.on && !phoneOk(s.phone) ? 'Enter a phone number, like +34 600 000 000.' : null,
    quiet: s.quiet.on && s.quiet.from === s.quiet.to ? 'Choose a different start and end time.' : null,
  }
}

/** Simulated connection to another app. */
function Connected({ name, place }: { name: string; place: string }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1000)
    return () => clearTimeout(t)
  }, [])
  return (
    <div aria-live="polite">
      <StatusIndicator
        status={ready ? 'success' : 'neutral'}
        label={ready ? `Connected (simulated). Alerts go to ${place}` : `Connecting to ${name}…`}
      />
    </div>
  )
}

/** How alerts are sent. Saves as it changes. */
export function ChannelSettings({ showErrors, first }: { showErrors: boolean; first?: boolean }) {
  const { settings, updateSettings, everyone, allAddresses, assignForSite, me } = useStore()
  const { channels, quiet } = settings
  const errors = channelErrors(settings)
  const [phoneLeft, setPhoneLeft] = useState(false)

  const setChannel = (c: keyof Settings['channels']) => (on: boolean) =>
    updateSettings((s) => ({ ...s, channels: { ...s.channels, [c]: on } }))
  const setQuiet = (change: Partial<Settings['quiet']>) =>
    updateSettings((s) => ({ ...s, quiet: { ...s.quiet, ...change } }))

  const assigned = new Set(
    allAddresses.flatMap((a) =>
      ALERT_KINDS.filter((k) => settings.watch[k].on).flatMap((k) => assignForSite(a.id, a.clientId)[k]),
    ),
  )
  const unreachable = channels.email || first ? [] : everyone.filter((p) => p.outside && assigned.has(p.id))

  return (
    <div className="rows">
      <div className="switch-row__head">
        <span className="switch-row__icon" aria-hidden>
          <AppWindow />
        </span>
        <div className="switch-row__text">
          <h3 className="t-strong">In Vigía</h3>
          <p className="t-body c-caption">Every alert is kept here, so nothing gets lost.</p>
        </div>
        <p className="always t-label">
          <LockKeyhole aria-hidden />
          Always on
        </p>
      </div>
      <Divider />
      <SwitchRow
        icon={<Mail />}
        title="Email"
        detail={first ? `To ${me.email}` : 'The best choice for people outside the agency.'}
        checked={channels.email}
        onChange={setChannel('email')}
      />
      {unreachable.length > 0 && (
        <Alert status="warning" title={`${joinList(unreachable.map((p) => p.name))} could miss alerts`}>
          People outside the agency get them by email. Turn email on so nothing is missed.
        </Alert>
      )}
      <Divider />
      <SwitchRow
        icon={<Hash />}
        title="Slack"
        detail="Post alerts in a channel your team already reads."
        checked={channels.slack}
        onChange={setChannel('slack')}
      >
        <Connected name="Slack" place="#client-websites" />
      </SwitchRow>
      <Divider />
      <SwitchRow
        icon={<Users />}
        title="Microsoft Teams"
        detail="Post alerts in one of your teams."
        checked={channels.teams}
        onChange={setChannel('teams')}
      >
        <Connected name="Microsoft Teams" place="Client websites" />
      </SwitchRow>
      <Divider />
      {settings.watch.down.on && (
        <>
          <SwitchRow
            icon={<MessageSquareText />}
            title="Text message"
            detail="Only to you, and only when a site stops loading."
            checked={channels.text}
            onChange={setChannel('text')}
          >
            <Field
              className="field-short"
              label="Your phone number"
              type="tel"
              autoComplete="off"
              placeholder="+34 600 000 000"
              value={settings.phone}
              error={showErrors || (phoneLeft && settings.phone) ? errors.phone : null}
              onBlur={() => setPhoneLeft(true)}
              onChange={(e) => updateSettings((s) => ({ ...s, phone: e.target.value }))}
            />
          </SwitchRow>
          <Divider />
        </>
      )}
      <SwitchRow
        icon={<MoonStar />}
        title="Quiet hours"
        detail="Hold alerts at night and send them in the morning."
        checked={quiet.on}
        onChange={(on) => setQuiet({ on })}
      >
        <div className="quiet">
          <Dropdown label="From" value={quiet.from} options={HOURS} onChange={(from) => setQuiet({ from })} />
          <Dropdown label="Until" value={quiet.to} options={HOURS} onChange={(to) => setQuiet({ to })} />
        </div>
        {errors.quiet && <HintText type="error">{errors.quiet}</HintText>}
        {settings.watch.down.on && (
          <Checkbox checked={quiet.letDown} onChange={(letDown) => setQuiet({ letDown })}>
            Alert us anyway if a site stops loading
          </Checkbox>
        )}
      </SwitchRow>
    </div>
  )
}
