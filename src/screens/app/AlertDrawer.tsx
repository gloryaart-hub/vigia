import { useState } from 'react'
import { Check, Hand, RotateCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { DiagnosisPanel } from '../../components/DiagnosisPanel'
import { PeoplePicker } from '../../components/PeoplePicker'
import { StatusIndicator } from '../../components/Feedback'
import { Timeline } from '../../components/Timeline'
import { useToast } from '../../components/Toasts'
import { useAgency, type Item } from '../../data/agency'
import { KIND_LABEL, ME, SURENESS, joinList } from '../../data/model'
import { useStore } from '../../data/store'
import { ITEM_STATE, itemWhen } from './parts'
import { storyOf } from './story'

export function AlertDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { itemById } = useAgency()
  const item = itemById(id)
  if (!item) return null
  return <Details item={item} onClose={onClose} />
}

function Details({ item, onClose }: { item: Item; onClose: () => void }) {
  const { updateAlert, renew, undoRenew, settings } = useStore()
  const toast = useToast()
  const story = storyOf(item, settings.channels)
  const [checking, setChecking] = useState(false)
  const [stillDown, setStillDown] = useState(false)
  const active = item.state === 'now' || item.state === 'soon' || item.state === 'later' || item.state === 'auto'

  // Demo: the first check finds it still down, the second one finds it working.
  const check = () => {
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      if (!stillDown) return setStillDown(true)
      updateAlert(item.id, { solvedAt: Date.now() })
      toast({ status: 'success', title: `${item.site.label} loads again`, body: 'We checked it from 2 places.' })
    }, 1500)
  }

  return (
    <Dialog
      title={item.title}
      onClose={onClose}
      footer={
        active && item.state !== 'auto' ? (
          <>
            {item.kind === 'down' ? (
              <Button variant="outline" loading={checking} iconLeft={<RotateCw aria-hidden />} onClick={check}>
                {checking ? 'Checking…' : 'Check again now'}
              </Button>
            ) : item.renewKey ? (
              <Button
                variant="outline"
                iconLeft={<Check aria-hidden />}
                onClick={() => {
                  renew(item.renewKey!, item.id)
                  toast({ status: 'success', title: 'Marked as renewed', body: 'We’ll tell you when the next date is near.' })
                  onClose()
                }}
              >
                It’s renewed
              </Button>
            ) : null}
            {item.open && !item.takenBy && (
              <Button iconLeft={<Hand aria-hidden />} onClick={() => updateAlert(item.id, { takenBy: ME })}>
                I’m on it
              </Button>
            )}
          </>
        ) : item.renewKey && item.state === 'solved' ? (
          <Button
            variant="outline"
            onClick={() => {
              undoRenew(item.renewKey!, item.id)
              onClose()
            }}
          >
            It isn’t renewed yet
          </Button>
        ) : undefined
      }
    >
      <div className="stack">
        <StatusIndicator status={ITEM_STATE[item.state].status} label={ITEM_STATE[item.state].label} />
        <p className="t-body">{item.detail}</p>
        {item.todo && !item.cause && (
          <div className="box stack">
            <p className="t-strong">What to do</p>
            <p className="t-body">{item.todo}</p>
          </div>
        )}
        {stillDown && item.state === 'now' && (
          <p className="t-body" role="status">
            We just checked: it still doesn’t load.
          </p>
        )}
      </div>

      {item.cause && <DiagnosisPanel item={item} />}

      <dl className="facts">
        <div>
          <dt>Website</dt>
          <dd>
            <Link className="link wrap-any" to={`/websites/${item.site.id}`} onClick={onClose}>
              {item.site.label}
            </Link>
          </dd>
        </div>
        <div>
          <dt>Client</dt>
          <dd>
            {item.site.client.name}, {KIND_LABEL[item.site.kind].toLowerCase()}
          </dd>
        </div>
        <div>
          <dt>{item.kind === 'down' ? 'Started' : 'Date'}</dt>
          <dd>{itemWhen(item)}</dd>
        </div>
        {item.affects && item.affects.length > 0 && (
          <div>
            <dt>Also affects</dt>
            <dd className="wrap-any">{joinList(item.affects.map((s) => s.label))}</dd>
          </div>
        )}
        {item.open && (
          <div>
            <dt>Answer</dt>
            <dd>{item.takenBy ? `${item.takenBy.id === ME ? 'You’re' : `${item.takenBy.name} is`} on it` : 'Not seen yet'}</dd>
          </div>
        )}
      </dl>

      {active && (
        <PeoplePicker
          label={
            item.open ? 'Who takes care of this' : item.state === 'auto' ? 'Who we’ll alert if it doesn’t renew' : 'Who will get the alert'
          }
          value={item.assignees.map((p) => p.id)}
          onChange={(ids) => updateAlert(item.id, { assignees: ids })}
        />
      )}

      {story.length > 0 && (
        <section className="stack" aria-label="What happened">
          <h3 className="t-strong">What happened</h3>
          <Timeline label="What happened" entries={story} />
          {item.state === 'now' && (
            <p className="t-caption">We checked {SURENESS.balanced.checks} times from 2 places before alerting anyone.</p>
          )}
        </section>
      )}
    </Dialog>
  )
}
