import { useId, useState, type FormEvent } from 'react'
import { BellOff, CornerDownRight, Globe, Hand, Pencil, Plus, RefreshCw, Search, Trash2, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ButtonGroup } from '../../components/Choice'
import { Field } from '../../components/Field'
import { ConfirmModal, Dialog } from '../../components/Dialog'
import { Avatar, AvatarGroup } from '../../components/Feedback'
import { MenuButton } from '../../components/MenuButton'
import { useToast } from '../../components/Toasts'
import { KIND_ICONS } from '../../components/AddressFields'
import { daysBetween, dueText, personName, useAgency, type Site } from '../../data/agency'
import { KIND_LABEL, formatDate, plural, type Client, type Person } from '../../data/model'
import { useStore } from '../../data/store'
import { useShell } from './AppShell'
import { EmptyState, Page, SiteState, breakable, carry } from './parts'

type Show = 'all' | 'attention' | 'paused'

/** A date, told by how close it is. Says it in words when it is near. */
export function DueDate({ date, now, calm }: { date: Date; now: Date; calm?: boolean }) {
  const n = daysBetween(now, date)
  const near = n <= 7 && !calm
  return (
    <span className={`due ${near ? 'due--near' : ''} ${calm ? 'due--calm' : ''}`} title={formatDate(date)}>
      {near && <TriangleAlert aria-hidden />}
      {dueText(n)}
      {near && <span className="sr-only"> (soon)</span>}
    </span>
  )
}

/** When a certificate ends, and whether someone has to do something about it. */
export function CertificateDate({ site, now }: { site: Site; now: Date }) {
  const { mode, by, late } = site.certificate
  const auto = mode === 'auto'
  return (
    <span className="renewal">
      <DueDate date={site.certificateUntil} now={now} calm={auto && !late} />
      <span className={`renewal__how t-caption ${auto && !late ? 'renewal__how--auto' : ''}`}>
        {auto ? <RefreshCw aria-hidden /> : <Hand aria-hidden />}
        {late ? 'Didn’t renew on its own' : auto ? 'Renews on its own' : by === 'Cloudflare' ? 'By hand, in Cloudflare' : 'By hand'}
      </span>
    </span>
  )
}

const needsAttention = (s: Site, now: Date) =>
  s.status === 'down' ||
  s.status === 'verifying' ||
  (s.status !== 'paused' &&
    ((s.certificate.mode === 'auto' ? s.certificate.late : daysBetween(now, s.certificateUntil) <= 7) ||
      daysBetween(now, s.domainUntil) <= 7))

function EditClient({ client, onClose }: { client: Client; onClose: () => void }) {
  const { allClients, renameClient } = useStore()
  const toast = useToast()
  const formId = useId()
  const [name, setName] = useState(client.name)
  const [tried, setTried] = useState(false)
  const error = !name.trim()
    ? 'Enter the client’s name.'
    : allClients.some((c) => c.id !== client.id && c.name.toLowerCase() === name.trim().toLowerCase())
      ? 'You already have a client with this name.'
      : null
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (error) return
    renameClient(client.id, name)
    toast({ status: 'success', title: 'Client saved', body: name.trim() })
    onClose()
  }
  return (
    <Dialog
      type="modal"
      title="Edit client"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button submit form={formId}>
            Save
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        <Field label="Client name" autoComplete="off" value={name} error={tried ? error : null} onChange={(e) => setName(e.target.value)} />
      </form>
    </Dialog>
  )
}

/** Who gets an alert, in little space. */
function Who({ people }: { people: Person[] }) {
  if (!people.length)
    return (
      <span className="cell-who c-caption">
        <BellOff aria-hidden />
        Nobody
      </span>
    )
  if (people.length > 1) return <AvatarGroup people={people} max={4} />
  return (
    <span className="cell-who">
      <Avatar name={people[0].name} photo={people[0].photo} size="sm" />
      {personName(people[0])}
    </span>
  )
}

export function WebsitesPage() {
  const { sites, now } = useAgency()
  const { allClients, assignForSite, everyone, removeClient } = useStore()
  const toast = useToast()
  const [editing, setEditing] = useState<Client | null>(null)
  const [deleting, setDeleting] = useState<Client | null>(null)
  const { addWebsite } = useShell()
  const [text, setText] = useState('')
  const [show, setShow] = useState<Show>('all')

  const q = text.trim().toLowerCase()
  const match = (s: Site) =>
    (!q || s.label.includes(q) || s.client.name.toLowerCase().includes(q)) &&
    (show === 'all' || (show === 'paused' ? s.status === 'paused' : needsAttention(s, now)))
  const groups = allClients
    .map((client) => ({ client, list: sites.filter((s) => s.clientId === client.id) }))
    .map((g) => ({ ...g, found: g.list.filter(match) }))
    .filter((g) => g.found.length)
  const count = (f: (s: Site) => boolean) => sites.filter(f).length

  return (
    <Page
      title="Websites"
      intro={`${plural(sites.length, 'address', 'addresses')} of ${plural(allClients.length, 'client', 'clients')}`}
      actions={
        <Button size="lg" iconLeft={<Plus aria-hidden />} onClick={() => addWebsite()}>
          Add a website
        </Button>
      }
    >
      <div className="toolbar">
        <Field
          className="toolbar__search"
          label="Search by client or address"
          type="search"
          trailing={<Search className="toolbar__icon" aria-hidden />}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <ButtonGroup
          label="Show"
          value={show}
          onChange={(v) => setShow(v as Show)}
          options={[
            { value: 'all', label: `All ${sites.length}` },
            { value: 'attention', label: `Need attention ${count((s) => needsAttention(s, now))}` },
            { value: 'paused', label: `Paused ${count((s) => s.status === 'paused')}` },
          ]}
        />
      </div>

      {groups.length ? (
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Website</th>
              <th scope="col">Status</th>
              <th scope="col">Certificate ends</th>
              <th scope="col">Domain renews</th>
              <th scope="col">Alerted if it stops loading</th>
            </tr>
          </thead>
          {groups.map(({ client, list, found }) => (
            <tbody key={client.id}>
              <tr className="table__group">
                <th scope="rowgroup" colSpan={5}>
                  <div>
                    <span className="t-strong">{client.name}</span>
                    <span className="t-caption">{plural(list.length, 'address', 'addresses')}</span>
                    <MenuButton
                      label={`Options of ${client.name}`}
                      actions={[
                        { label: 'Add a website', icon: <Plus aria-hidden />, run: () => addWebsite(client.id) },
                        { label: 'Edit client', icon: <Pencil aria-hidden />, run: () => setEditing(client) },
                        { label: 'Delete client', icon: <Trash2 aria-hidden />, destructive: true, run: () => setDeleting(client) },
                      ]}
                    />
                  </div>
                </th>
              </tr>
              {found.map((s) => {
                const Icon = KIND_ICONS[s.kind]
                const who = assignForSite(s.id, s.clientId).down.flatMap((id) => everyone.find((p) => p.id === id) ?? [])
                const shares = s.main && s.main.address.domain === s.address.domain
                const samePage = s.main && s.main.address.host === s.address.host
                return (
                  <tr key={s.id} className="table__row">
                    <td>
                      <div className="cell-site">
                        {s.kind !== 'main' && <CornerDownRight className="cell-site__branch" aria-hidden />}
                        <Icon className="cell-site__icon" aria-hidden />
                        <div>
                          <Link className="cell-site__link t-label wrap-any" to={`/websites/${s.id}`} onClick={carry}>
                            {breakable(s.label)}
                          </Link>
                          <p className="t-caption">{KIND_LABEL[s.kind]}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Status">
                      <SiteState site={s} />
                    </td>
                    <td data-label="Certificate ends">
                      {samePage ? <span className="c-caption">Same as main</span> : <CertificateDate site={s} now={now} />}
                    </td>
                    <td data-label="Domain renews">
                      {shares ? <span className="c-caption">Same as main</span> : <DueDate date={s.domainUntil} now={now} />}
                    </td>
                    <td data-label="Alerted">
                      <Who people={who} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          ))}
        </table>
      ) : q || show !== 'all' ? (
        <EmptyState
          icon={<Search />}
          title={show === 'attention' && !q ? 'Nothing needs attention' : 'No websites here'}
          action={
            <Button
              variant="outline"
              onClick={() => {
                setText('')
                setShow('all')
              }}
            >
              Show all websites
            </Button>
          }
        >
          {q ? `Nothing matches “${text.trim()}”. Try another word.` : 'Every website you follow is in the full list.'}
        </EmptyState>
      ) : (
        <EmptyState
          icon={<Globe />}
          title="You’re not watching any website"
          action={<Button onClick={() => addWebsite()}>Add a website</Button>}
        >
          Add the first one and we’ll start checking it right away.
        </EmptyState>
      )}
      {editing && <EditClient client={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.name}?`}
          body={`We’ll stop watching ${plural(
            sites.filter((s) => s.clientId === deleting.id).length,
            'address',
            'addresses',
          )} of this client, and their history will be deleted. This can’t be undone. The websites themselves won’t change.`}
          action="Delete client"
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            removeClient(deleting.id)
            toast({ status: 'information', title: 'Client deleted', body: `${deleting.name} was removed.` })
            setDeleting(null)
          }}
        />
      )}
    </Page>
  )
}
