import { useState } from 'react'
import { ArrowLeft, ChevronRight, Globe, CalendarClock, LockKeyhole, Pause, Play, Plus, RotateCw, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { KIND_ICONS } from '../../components/AddressFields'
import { AssignTable } from '../../components/AssignTable'
import { Button } from '../../components/Button'
import { ButtonGroup } from '../../components/Choice'
import { ConfirmModal } from '../../components/Dialog'
import { DiagnosisPanel } from '../../components/DiagnosisPanel'
import { useToast } from '../../components/Toasts'
import { byUrgency, daysLeftText, formatTime, startOfDay, useAgency, type Site } from '../../data/agency'
import { KIND_LABEL, formatDate, plural } from '../../data/model'
import { useStore } from '../../data/store'
import { useShell } from './AppShell'
import { EmptyState, ItemRow, Page, SiteState, Widget, breakable } from './parts'
import { SiteUptime } from './Uptime'
import { DueDate } from './Websites'

const relation = (s: Site) => {
  if (!s.main) return ''
  if (s.kind === 'forward') return `Takes visitors to ${s.main.label}.`
  if (s.main.address.host === s.address.host) return `A page inside ${s.main.label}.`
  if (s.main.address.domain === s.address.domain) return `Part of ${s.main.address.domain}.`
  return 'It has its own domain.'
}

/** How the certificate and the domain are renewed, and where. */
function Renewals({ site }: { site: Site }) {
  const { sites, now } = useAgency()
  const { setCertificateMode } = useStore()
  const { mode, by, late } = site.certificate
  const depend = sites.filter((s) => s.id !== site.id && s.address.domain === site.address.domain).length
  const left = daysLeftText(Math.round((site.certificateUntil.getTime() - startOfDay(now).getTime()) / 86_400_000))
  return (
    <Widget title="How it’s renewed">
      <div className="renew">
        <LockKeyhole aria-hidden />
        <div className="renew__text">
          <p className="t-label">Certificate</p>
          <p className="t-body c-caption">
            {mode === 'auto'
              ? late
                ? `It should have renewed by now, and it ends ${left}. Ask the hosting company why it didn’t.`
                : 'It renews on its own, so there’s nothing to do. We’ll only alert someone if it hasn’t renewed 2 days before.'
              : by === 'Cloudflare'
                ? 'This website is behind Cloudflare. Someone has to renew it there, in the section called SSL/TLS.'
                : 'Someone has to ask the hosting company or the developer to renew it.'}
          </p>
          <ButtonGroup
            label="How the certificate renews"
            value={mode}
            onChange={(m) => setCertificateMode(site.address.host, m as 'auto' | 'manual')}
            options={[
              { value: 'auto', label: 'On its own' },
              { value: 'manual', label: 'By hand' },
            ]}
          />
          <p className="t-caption">We worked this out from the certificate. Change it if it’s wrong.</p>
        </div>
      </div>
      <div className="renew">
        <CalendarClock aria-hidden />
        <div className="renew__text">
          <p className="t-label">Domain</p>
          <p className="t-body c-caption">
            Bought at {site.boughtAt}. Renew it there.
            {depend > 0 && ` ${plural(depend, 'other address depends', 'other addresses depend')} on it.`}
          </p>
        </div>
      </div>
    </Widget>
  )
}

export function WebsiteDetail() {
  const { id = '' } = useParams()
  const { siteById } = useAgency()
  const site = siteById(id)
  if (!site) {
    return (
      <Page title="Website not found">
        <EmptyState
          icon={<Globe />}
          title="We’re not watching this website"
          action={
            <Link className="btn btn--outline btn--md" to="/websites">
              See all websites
            </Link>
          }
        >
          Someone may have removed it.
        </EmptyState>
      </Page>
    )
  }
  return <Detail key={site.id} site={site} />
}

function Detail({ site }: { site: Site }) {
  const { now, sites, items } = useAgency()
  const { assignForSite, everyone, setSiteAssign, togglePaused, removeAddress, paused } = useStore()
  const { addWebsite, openItem } = useShell()
  const toast = useToast()
  const navigate = useNavigate()
  const [checking, setChecking] = useState(false)
  const [checkedAt, setCheckedAt] = useState<Date | null>(null)
  const [removing, setRemoving] = useState(false)

  const isPaused = paused.includes(site.id)
  const downs = items.filter((i) => i.kind === 'down' && i.site.id === site.id)
  const dates = items.filter(
    (i) =>
      i.kind !== 'down' &&
      i.site.clientId === site.clientId &&
      (i.kind === 'certificate' ? i.site.address.host === site.address.host : i.site.address.domain === site.address.domain),
  )
  const problem = downs.find((i) => i.state === 'now')
  // Addresses that share a certificate or a domain share its alerts too.
  const family = sites.filter((s) => s.clientId === site.clientId)
  const certificateOwner = family.find((s) => s.address.host === site.address.host) ?? site
  const domainOwner = family.find((s) => s.address.domain === site.address.domain) ?? site
  const peopleOf = (owner: Site, kind: 'certificate' | 'domain') => ({
    people: assignForSite(owner.id, owner.clientId)[kind].flatMap((id) => everyone.find((p) => p.id === id) ?? []),
    why: `The same as ${owner.label}`,
  })
  const open = [...dates, ...downs].filter((i) => i.open).sort(byUrgency)
  const past = [...dates, ...downs]
    .filter((i) => i.state === 'solved' || i.state === 'ruledOut')
    .sort((a, b) => b.at.getTime() - a.at.getTime())
  const related = sites.filter((s) => s.clientId === site.clientId && s.id !== site.id)

  const check = () => {
    if (problem) return openItem(problem.id)
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      setCheckedAt(new Date())
      toast({ status: 'success', title: `${site.label} loads fine`, body: 'Checked just now (simulated).' })
    }, 1500)
  }

  return (
    <Page
      title={site.label}
      site
      intro={
        <>
          {site.client.name}, {KIND_LABEL[site.kind].toLowerCase()}. {relation(site)}
        </>
      }
      back={
        <Link className="back link t-label" to="/websites">
          <ArrowLeft aria-hidden />
          Websites
        </Link>
      }
      actions={
        <>
          <Button
            variant="outline"
            iconLeft={isPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
            onClick={() => {
              togglePaused(site.id)
              toast(
                isPaused
                  ? { status: 'success', title: 'Watching again', body: `We’re checking ${site.label}.` }
                  : { status: 'information', title: 'Paused', body: `No alerts for ${site.label} until you resume.` },
              )
            }}
          >
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          {!isPaused && (
            <Button iconLeft={<RotateCw aria-hidden />} loading={checking} onClick={check}>
              {checking ? 'Checking…' : 'Check now'}
            </Button>
          )}
        </>
      }
    >
      <div className="columns">
        <div className="columns__main">
          {problem && <DiagnosisPanel item={problem} level={2} />}
          {open.length > 0 && (
            <Widget title="Open alerts">
              <ul className="lines">
                {open.map((i) => (
                  <li key={i.id}>
                    <ItemRow item={i} />
                  </li>
                ))}
              </ul>
            </Widget>
          )}
          <SiteUptime site={site} />
          <Widget title="What has happened">
            {past.length ? (
              <ul className="lines">
                {past.map((i) => (
                  <li key={i.id}>
                    <ItemRow item={i} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="t-body c-caption">Nothing so far. Problems and false alarms will be listed here.</p>
            )}
          </Widget>
        </div>
        <div className="columns__side">
          <Widget title="Right now">
            <dl className="facts">
              <div>
                <dt>Status</dt>
                <dd>
                  <SiteState site={site} />
                </dd>
              </div>
              <div>
                <dt>Last check</dt>
                <dd>
                  {isPaused
                    ? 'Paused'
                    : checking || site.status === 'checking'
                      ? 'Checking…'
                      : checkedAt
                        ? formatTime(checkedAt)
                        : '2 minutes ago'}
                </dd>
              </div>
              <div>
                <dt>Certificate ends</dt>
                <dd>
                  <DueDate
                    date={site.certificateUntil}
                    now={now}
                    calm={site.certificate.mode === 'auto' && !site.certificate.late}
                  />
                  <span className="t-caption">{formatDate(site.certificateUntil)}</span>
                </dd>
              </div>
              <div>
                <dt>Domain renews</dt>
                <dd>
                  <DueDate date={site.domainUntil} now={now} />
                  <span className="t-caption">{formatDate(site.domainUntil)}</span>
                </dd>
              </div>
            </dl>
          </Widget>
          <Renewals site={site} />
          <Widget title="Who gets the alerts">
            <AssignTable
              value={assignForSite(site.id, site.clientId)}
              onChange={(kind, people) => setSiteAssign(site.id, kind, people)}
              shared={{
                ...(certificateOwner.id !== site.id && { certificate: peopleOf(certificateOwner, 'certificate') }),
                ...(domainOwner.id !== site.id && { domain: peopleOf(domainOwner, 'domain') }),
              }}
            />
            <p className="t-caption">Only for this website. Choose several people, or nobody.</p>
          </Widget>
          <Widget
            title={`Also from ${site.client.name}`}
            action={
              <Button variant="transparent" size="sm" iconLeft={<Plus aria-hidden />} onClick={() => addWebsite(site.clientId)}>
                Add
              </Button>
            }
          >
            {related.length ? (
              <ul className="lines">
                {related.map((s) => {
                  const Icon = KIND_ICONS[s.kind]
                  return (
                    <li key={s.id}>
                      <Link className="line" to={`/websites/${s.id}`}>
                        <Icon aria-hidden />
                        <span className="line__text">
                          <span className="t-label wrap-any">{breakable(s.label)}</span>
                          <span className="t-caption">{KIND_LABEL[s.kind]}</span>
                        </span>
                        <SiteState site={s} />
                        <ChevronRight aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="t-body c-caption">No other addresses yet.</p>
            )}
          </Widget>
          <div>
            <Button variant="destructive-quiet" iconLeft={<Trash2 aria-hidden />} onClick={() => setRemoving(true)}>
              Stop watching this website
            </Button>
          </div>
        </div>
      </div>
      {removing && (
        <ConfirmModal
          title={`Stop watching ${site.label}?`}
          body="We’ll stop checking it, and its history will be deleted. This can’t be undone. The website itself won’t change."
          action="Stop watching"
          onClose={() => setRemoving(false)}
          onConfirm={() => {
            setRemoving(false)
            removeAddress(site.id)
            toast({ status: 'information', title: 'Not watching anymore', body: `${site.label} was removed.` })
            navigate('/websites')
          }}
        />
      )}
    </Page>
  )
}
