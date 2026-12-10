import { useState } from 'react'
import { Check, ChevronRight, CircleAlert, Globe, Hand, Plus, Stethoscope, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, ButtonIcon } from '../../components/Button'
import { diagnosisOf } from '../../components/DiagnosisPanel'
import { AvatarGroup } from '../../components/Feedback'
import {
  daysBetween,
  dueText,
  formatDay,
  formatTime,
  peopleNames,
  useAgency,
  type Item,
  type Site,
} from '../../data/agency'
import { KIND_LABEL, ME, plural } from '../../data/model'
import { useStore } from '../../data/store'
import { useShell } from './AppShell'
import { EmptyState, ItemIcon, Page, SiteState, Widget, breakable, itemTone } from './parts'
import { Calendar } from './Calendar'
import { AgencyUptime } from './Uptime'

/** The most urgent thing, with what to do about it. */
function Urgent({ item }: { item: Item }) {
  const { openItem } = useShell()
  const { updateAlert } = useStore()
  const { assignees, takenBy } = item
  const you = assignees.some((p) => p.id === ME)
  const answer = takenBy
    ? `${takenBy.id === ME ? 'You’re' : `${takenBy.name} is`} on it.`
    : !assignees.length
      ? 'Nobody is set to get this alert.'
      : `${peopleNames(assignees)} ${assignees.length > 1 || you ? 'were' : 'was'} alerted. ${
          assignees.length > 1 ? 'Nobody has' : you ? 'You haven’t' : 'They haven’t'
        } answered yet.`
  const diagnosis = diagnosisOf(item)
  return (
    <div className="urgent" role="alert">
      <span className="urgent__icon" aria-hidden>
        <CircleAlert />
      </span>
      <div className="urgent__text">
        <p className="t-strong wrap-any">{item.title}</p>
        <p className="t-body">
          {item.hasTime ? `Since ${formatTime(item.at)}, confirmed after 3 checks. ` : ''}
          {answer}
        </p>
        {diagnosis && (
          <p className="urgent__why t-body">
            <Stethoscope aria-hidden />
            <span>
              Probably: <span className="t-strong">{diagnosis.short}</span>
            </span>
          </p>
        )}
      </div>
      {assignees.length > 0 && <AvatarGroup people={assignees} size="md" />}
      <div className="urgent__actions">
        {!takenBy && (
          <Button variant="outline" iconLeft={<Hand aria-hidden />} onClick={() => updateAlert(item.id, { takenBy: ME })}>
            I’m on it
          </Button>
        )}
        <Button variant="outline" onClick={() => openItem(item.id)}>
          See details
        </Button>
      </div>
    </div>
  )
}

const TIPS = 3

/** What the setup left for later. */
function NextSteps() {
  const { tipsDone, finishTip } = useStore()
  const navigate = useNavigate()
  const { addWebsite } = useShell()
  const tips = [
    { id: 'people', title: 'Choose who gets each alert', detail: 'Right now, yours come to you', go: () => navigate('/people') },
    { id: 'watch', title: 'Review what we watch', detail: 'And how sure to be before alerting', go: () => navigate('/settings/watch') },
    { id: 'more', title: 'Add your other clients', detail: 'All their websites in one place', go: () => addWebsite() },
  ]
  const left = tips.filter((t) => !tipsDone.includes(t.id))
  if (!left.length) return null
  return (
    <Widget
      title="Finish setting up"
      action={
        <ButtonIcon
          size="sm"
          label="Hide these steps"
          icon={<X aria-hidden />}
          onClick={() => tips.forEach((t) => finishTip(t.id))}
        />
      }
    >
      <ul className="lines">
        {tips.map((t) => {
          const done = tipsDone.includes(t.id)
          return (
            <li key={t.id}>
              <button
                type="button"
                className="line"
                onClick={() => {
                  finishTip(t.id)
                  t.go()
                }}
              >
                <span className={`tip ${done ? 'tip--done' : ''}`} aria-hidden>
                  {done && <Check />}
                </span>
                <span className="line__text">
                  <span className="t-label">
                    {t.title}
                    {done && <span className="sr-only"> (done)</span>}
                  </span>
                  <span className="t-caption">{t.detail}</span>
                </span>
                <ChevronRight aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
    </Widget>
  )
}

const siteRank = (s: Site) => ({ down: 0, verifying: 1, checking: 2, ok: 4, paused: 5 })[s.status]

function SitesWidget() {
  const { sites, items, now } = useAgency()
  const { addWebsite } = useShell()
  const nextDate = (s: Site) =>
    items
      .filter(
        (i) =>
          i.kind !== 'down' &&
          i.state !== 'solved' &&
          i.state !== 'auto' &&
          i.site.clientId === s.clientId &&
          (i.kind === 'certificate' ? i.site.address.host === s.address.host : i.site.address.domain === s.address.domain),
      )
      .sort((a, b) => a.at.getTime() - b.at.getTime())[0]
  const list = sites
    .map((s) => ({ site: s, next: nextDate(s), isNew: s.client.sample ? 1 : 0 }))
    .sort(
      (a, b) =>
        siteRank(a.site) - siteRank(b.site) ||
        (a.next ? daysBetween(now, a.next.at) : 9999) - (b.next ? daysBetween(now, b.next.at) : 9999),
    )
  // The person's own newest website is always in sight.
  const own = list.find((x) => !x.isNew && x.site.kind === 'main') ?? list.find((x) => !x.isNew)
  let top = list.slice(0, 7)
  if (own && !top.includes(own)) top = [...top.slice(0, 6), own]
  const fine = sites.filter((s) => s.status === 'ok').length

  if (!sites.length) {
    return (
      <Widget title="Websites">
        <EmptyState
          icon={<Globe />}
          title="You’re not watching any websites"
          action={
            <Button variant="outline" iconLeft={<Plus aria-hidden />} onClick={() => addWebsite()}>
              Add a website
            </Button>
          }
        >
          Add one and we’ll start checking it. How it loads will show up here.
        </EmptyState>
      </Widget>
    )
  }

  return (
    <Widget
      title="Websites"
      action={
        <Link className="link t-label" to="/websites">
          See all {sites.length}
        </Link>
      }
    >
      <p className="t-body c-caption">
        {fine === sites.length ? 'All of them load fine.' : `${fine} of ${sites.length} load fine. The ones that need attention come first.`}
      </p>
      <AgencyUptime />
      <ul className="lines">
        {top.map(({ site, next }) => (
          <li key={site.id}>
            <Link className="line site-line" to={`/websites/${site.id}`}>
              <span className="line__text">
                <span className="t-label wrap-any">{breakable(site.label)}</span>
                <span className="t-caption">
                  {site.client.name}, {KIND_LABEL[site.kind].toLowerCase()}
                </span>
              </span>
              <span className="site-line__next t-caption">
                {next ? (
                  <>
                    <span className={`tone--${itemTone(next)} site-line__icon`}>
                      <ItemIcon item={next} />
                    </span>
                    {next.kind === 'domain' ? 'Domain' : 'Certificate'} {dueText(next.daysLeft)}
                  </>
                ) : null}
              </span>
              <span className="site-line__state">
                <SiteState site={site} />
              </span>
              <ChevronRight aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  )
}

export function Dashboard() {
  const { now, open, sites } = useAgency()
  const { me, welcomed, welcome, clients, settings, tipsDone } = useStore()
  const { addWebsite } = useShell()
  const [greeting] = useState(() => (now.getHours() < 12 ? 'Good morning' : now.getHours() < 19 ? 'Good afternoon' : 'Good evening'))
  const urgent = open.filter((i) => i.state === 'now')
  const first = clients[0]
  const checking = sites.some((s) => s.status === 'checking')
  const own = sites.filter((s) => s.clientId === first?.id)

  return (
    <Page
      title={`${greeting}, ${me.name.split(' ')[0]}`}
      intro={`${formatDay(now)}. ${
        urgent.length
          ? `${plural(urgent.length, 'thing needs', 'things need')} someone now.`
          : 'Nothing needs you right now.'
      }`}
      actions={
        <Button size="lg" iconLeft={<Plus aria-hidden />} onClick={() => addWebsite()}>
          Add a website
        </Button>
      }
    >
      {!welcomed && first && (
        <div className="welcome" role="status">
          <span className={`tip ${checking ? '' : 'tip--done'}`} aria-hidden>
            {!checking && <Check />}
          </span>
          <div className="urgent__text">
            <p className="t-strong">
              {checking ? `Checking ${first.name} for the first time…` : `We’re now watching ${first.name}`}
            </p>
            <p className="t-body c-caption">
              {checking
                ? 'This takes a few seconds.'
                : `${plural(own.length, 'address', 'addresses')} checked. If something happens, we’ll tell you${
                    settings.channels.email ? ' here and by email' : ' here'
                  }.`}
            </p>
          </div>
          <ButtonIcon size="sm" label="Close" icon={<X aria-hidden />} onClick={welcome} />
        </div>
      )}
      {urgent.slice(0, 2).map((i) => (
        <Urgent key={i.id} item={i} />
      ))}
      <Calendar />
      {tipsDone.length < TIPS ? (
        <div className="columns">
          <div className="columns__main">
            <SitesWidget />
          </div>
          <div className="columns__side">
            <NextSteps />
          </div>
        </div>
      ) : (
        <SitesWidget />
      )}
    </Page>
  )
}
