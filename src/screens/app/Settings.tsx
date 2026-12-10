import { useState } from 'react'
import { Layers } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChannelSettings } from '../../components/ChannelSettings'
import { SwitchRow } from '../../components/Choice'
import { ConfirmModal } from '../../components/Dialog'
import { Divider } from '../../components/Feedback'
import { WatchSettings } from '../../components/WatchSettings'
import { useStore } from '../../data/store'
import { Page, Tabs } from './parts'

const INTRO: Record<string, string> = {
  watch: 'For all your websites. Changes are saved as you make them.',
  alerts: 'For everyone. Changes are saved as you make them.',
  account: 'Your details, and what this demo shows.',
}

function AccountSettings() {
  const { me, account, sample, setSample, startOver, signOut } = useStore()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  return (
    <div className="rows">
      <dl className="facts">
        <div>
          <dt>Name</dt>
          <dd>{me.name}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd className="wrap-any">{me.email}</dd>
        </div>
        {account?.agency && (
          <div>
            <dt>Agency</dt>
            <dd>{account.agency}</dd>
          </div>
        )}
      </dl>
      <Divider />
      <SwitchRow
        level={2}
        icon={<Layers />}
        title="Sample clients"
        detail="Invented clients, people and alerts, so you can see how Vigía looks with everything in place. Your own websites stay."
        checked={sample}
        onChange={setSample}
      />
      <Divider />
      <div className="setting-line">
        <div className="group__head">
          <h2 className="t-strong">Start the demo again</h2>
          <p className="t-body c-caption">Deletes what you added and goes back to the setup.</p>
        </div>
        <Button variant="outline" onClick={() => setAsking(true)}>
          Start again
        </Button>
      </div>
      <Divider />
      <div className="setting-line">
        <div className="group__head">
          <h2 className="t-strong">Sign out</h2>
          <p className="t-body c-caption">Everything stays saved on this computer.</p>
        </div>
        <Button variant="outline" onClick={signOut}>
          Sign out
        </Button>
      </div>
      {asking && (
        <ConfirmModal
          title="Start the demo again?"
          body="The websites, people and preferences you added will be deleted. This can’t be undone."
          action="Start again"
          onClose={() => setAsking(false)}
          onConfirm={() => {
            startOver()
            navigate('/setup')
          }}
        />
      )}
    </div>
  )
}

export function SettingsPage() {
  const { tab = 'watch' } = useParams()
  if (!(tab in INTRO)) return <Navigate to="/settings" replace />
  return (
    <Page title="Settings" intro={INTRO[tab]}>
      <Tabs
        label="Settings"
        tabs={[
          { to: '/settings', also: '/settings/watch', label: 'What we watch' },
          { to: '/settings/alerts', label: 'How alerts are sent' },
          { to: '/settings/account', label: 'Account and demo' },
        ]}
      />
      <div className="narrow panel">
        {tab === 'watch' && <WatchSettings />}
        {tab === 'alerts' && <ChannelSettings showErrors />}
        {tab === 'account' && <AccountSettings />}
      </div>
    </Page>
  )
}
