import { useState } from 'react'
import { BellOff, CircleCheck } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Dropdown } from '../../components/Dropdown'
import { useAgency, type Item } from '../../data/agency'
import { ALERT_KINDS, ALERT_LABEL, ME } from '../../data/model'
import { useStore } from '../../data/store'
import { EmptyState, ItemRow, Page, Tabs } from './parts'

const TABS = ['open', 'solved', 'false-alarms'] as const
type Tab = (typeof TABS)[number]

const INTRO: Record<Tab, string> = {
  open: 'What is waiting for someone, the most urgent first.',
  solved: 'What already happened and was sorted out.',
  'false-alarms': 'These didn’t load once. We checked again, they were fine, and nobody was interrupted.',
}

function Group({ title, items }: { title: string; items: Item[] }) {
  if (!items.length) return null
  return (
    <section className="item-group" aria-label={title}>
      <h2 className="t-strong">
        {title} <span className="c-caption">{items.length}</span>
      </h2>
      <ul className="item-list">
        {items.map((i) => (
          <li key={i.id}>
            <ItemRow item={i} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function AlertsPage() {
  const { tab = 'open' } = useParams()
  const { items, open } = useAgency()
  const { everyone } = useStore()
  const [kind, setKind] = useState('all')
  const [who, setWho] = useState('all')
  if (!TABS.includes(tab as Tab)) return <Navigate to="/alerts" replace />

  const newest = (list: Item[]) => [...list].sort((a, b) => b.at.getTime() - a.at.getTime())
  const solved = newest(items.filter((i) => i.state === 'solved'))
  const glitches = newest(items.filter((i) => i.state === 'ruledOut'))
  const filtered = (list: Item[]) =>
    list.filter((i) => (kind === 'all' || i.kind === kind) && (who === 'all' || (who === 'none' ? !i.assignees.length : i.assignees.some((p) => p.id === who))))
  const list = filtered(tab === 'open' ? open : tab === 'solved' ? solved : glitches)
  const filtering = (kind !== 'all' && tab !== 'false-alarms') || who !== 'all'

  return (
    <Page title="Alerts" intro={INTRO[tab as Tab]}>
      <Tabs
        label="Alerts"
        tabs={[
          { to: '/alerts', label: 'Open', count: open.length },
          { to: '/alerts/solved', label: 'Solved', count: solved.length },
          { to: '/alerts/false-alarms', label: 'False alarms', count: glitches.length },
        ]}
      />
      <div className="toolbar">
        {tab !== 'false-alarms' && (
          <Dropdown
            className="toolbar__pick"
            label="Type"
            value={kind}
            onChange={setKind}
            options={[{ value: 'all', label: 'All types' }, ...ALERT_KINDS.map((k) => ({ value: k, label: ALERT_LABEL[k] }))]}
          />
        )}
        <Dropdown
          className="toolbar__pick"
          label="Person"
          value={who}
          onChange={setWho}
          options={[
            { value: 'all', label: 'Everyone' },
            { value: 'none', label: 'Nobody' },
            ...everyone.map((p) => ({ value: p.id, label: p.id === ME ? `${p.name} (you)` : p.name })),
          ]}
        />
      </div>
      {!list.length ? (
        <EmptyState
          icon={tab === 'false-alarms' ? <BellOff /> : <CircleCheck />}
          title={filtering ? 'Nothing with these filters' : tab === 'open' ? 'Nothing is waiting' : 'Nothing here yet'}
          action={
            filtering ? (
              <Button
                variant="outline"
                onClick={() => {
                  setKind('all')
                  setWho('all')
                }}
              >
                Show everything
              </Button>
            ) : undefined
          }
        >
          {filtering
            ? 'Choose another type or person.'
            : tab === 'open'
              ? 'If something happens, it will appear here.'
              : 'It will fill up as we watch your websites.'}
        </EmptyState>
      ) : tab === 'open' ? (
        <>
          <Group title="Needs someone now" items={list.filter((i) => i.state === 'now')} />
          <Group title="In 7 days or less" items={list.filter((i) => i.state === 'soon')} />
          <Group title="Later" items={list.filter((i) => i.state === 'later')} />
        </>
      ) : (
        <ul className="item-list">
          {list.map((i) => (
            <li key={i.id}>
              <ItemRow item={i} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}
