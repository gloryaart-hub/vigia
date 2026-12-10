import { useState } from 'react'
import { Trash2, UserRoundPlus } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { AssignTable, KIND_ICON } from '../../components/AssignTable'
import { Button, ButtonIcon } from '../../components/Button'
import { ConfirmModal } from '../../components/Dialog'
import { Avatar } from '../../components/Feedback'
import { PeoplePicker } from '../../components/PeoplePicker'
import { PersonDrawer } from '../../components/PersonForm'
import { useToast } from '../../components/Toasts'
import { describePerson, useAgency } from '../../data/agency'
import { ALERT_KINDS, ALERT_LABEL, ME, joinList, plural, type AlertKind, type Person } from '../../data/model'
import { useStore } from '../../data/store'
import { Page, Tabs } from './parts'

function PeopleList() {
  const { everyone, allClients, allAddresses, assignForSite, settings, removePerson } = useStore()
  const { open } = useAgency()
  const toast = useToast()
  const [removing, setRemoving] = useState<Person | null>(null)
  const kinds = ALERT_KINDS.filter((k) => settings.watch[k].on)

  return (
    <>
      <ul className="item-list">
        {everyone.map((p) => {
          const gets = kinds
            .map((k) => ({
              kind: k,
              clients: allClients.filter((c) =>
                allAddresses.some((a) => a.clientId === c.id && assignForSite(a.id, c.id)[k].includes(p.id)),
              ),
            }))
            .filter((g) => g.clients.length)
          const waiting = open.filter((i) => i.assignees.some((x) => x.id === p.id)).length
          return (
            <li key={p.id} className="person">
              <Avatar name={p.name} photo={p.photo} />
              <div className="person__who">
                <p className="t-label">
                  {p.name}
                  {p.id === ME && <span className="c-caption"> (you)</span>}
                </p>
                <p className="t-caption">{p.id === ME ? 'At the agency' : describePerson(p)}</p>
                <p className="t-caption wrap-any">{p.email}</p>
              </div>
              <ul className="person__gets">
                {gets.map(({ kind, clients }) => {
                  const Icon = KIND_ICON[kind]
                  return (
                    <li key={kind}>
                      <Icon aria-hidden />
                      <span>
                        {ALERT_LABEL[kind]}
                        <span className="t-caption">
                          {clients.length === allClients.length && clients.length > 1
                            ? 'All clients'
                            : clients.length > 3
                              ? `${clients.length} clients`
                              : joinList(clients.map((c) => c.name))}
                        </span>
                      </span>
                    </li>
                  )
                })}
                {!gets.length && <li className="c-caption">Doesn’t get any alerts yet</li>}
              </ul>
              <p className="person__open t-caption">{waiting ? plural(waiting, 'open alert', 'open alerts') : 'Nothing open'}</p>
              <div className="person__end">
                {p.id !== ME && (
                  <ButtonIcon label={`Remove ${p.name}`} icon={<Trash2 aria-hidden />} onClick={() => setRemoving(p)} />
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {removing && (
        <ConfirmModal
          title={`Remove ${removing.name}?`}
          body="They’ll stop getting alerts. The ones only they had will come to you, and you can give them to someone else."
          action="Remove"
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            removePerson(removing.id)
            toast({ status: 'information', title: `${removing.name} was removed`, body: 'The alerts only they had now come to you.' })
            setRemoving(null)
          }}
        />
      )}
    </>
  )
}

function WhoGetsWhat() {
  const { settings, updateSettings, allClients, allAddresses, assignFor, assignForSite, setClientAssign } = useStore()
  /** Websites with people of their own. */
  const different = (clientId: string, k: AlertKind) =>
    allAddresses.filter(
      (a) => a.clientId === clientId && assignForSite(a.id, clientId)[k].join() !== assignFor(clientId)[k].join(),
    ).length
  const kinds = ALERT_KINDS.filter((k) => settings.watch[k].on)
  return (
    <>
      {kinds.length > 0 && allClients.length > 0 && (
        <table className="table matrix">
          <thead>
            <tr>
              <th scope="col">Client</th>
              {kinds.map((k) => {
                const Icon = KIND_ICON[k]
                return (
                  <th key={k} scope="col">
                    <span className="matrix__kind">
                      <Icon aria-hidden />
                      {ALERT_LABEL[k]}
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {allClients.map((c) => (
              <tr key={c.id}>
                <th scope="row" className="t-label">
                  {c.name}
                </th>
                {kinds.map((k) => (
                  <td key={k} data-label={ALERT_LABEL[k]}>
                    <PeoplePicker
                      hideLabel
                      label={`Who gets “${ALERT_LABEL[k]}” alerts of ${c.name}`}
                      value={assignFor(c.id)[k]}
                      onChange={(ids) => setClientAssign(c.id, k, ids)}
                    />
                    {different(c.id, k) > 0 && (
                      <p className="matrix__note t-caption">
                        {plural(different(c.id, k), 'website has', 'websites have')} other people
                      </p>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <section className="narrow panel stack" aria-label="New clients">
        <div className="group__head">
          <h2 className="t-strong">New clients</h2>
          <p className="t-body c-caption">Who gets the alerts of a client until you choose someone above.</p>
        </div>
        <AssignTable
          value={settings.assign}
          onChange={(kind, ids) => updateSettings((s) => ({ ...s, assign: { ...s.assign, [kind]: ids } }))}
        />
      </section>
    </>
  )
}

export function PeoplePage() {
  const { tab = 'list' } = useParams()
  const { everyone } = useStore()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  if (tab !== 'list' && tab !== 'alerts') return <Navigate to="/people" replace />
  return (
    <Page
      title="People"
      intro="Everyone who can get alerts, from your agency or from outside."
      actions={
        <Button size="lg" iconLeft={<UserRoundPlus aria-hidden />} onClick={() => setAdding(true)}>
          Add a person
        </Button>
      }
    >
      <Tabs
        label="People"
        tabs={[
          { to: '/people', label: 'Everyone', count: everyone.length },
          { to: '/people/alerts', label: 'Who gets each alert' },
        ]}
      />
      {tab === 'list' ? <PeopleList /> : <WhoGetsWhat />}
      {adding && (
        <PersonDrawer
          onClose={() => setAdding(false)}
          onAdded={(_, name) => {
            setAdding(false)
            toast({ status: 'success', title: `${name} was added`, body: 'Choose their alerts in “Who gets each alert”.' })
          }}
        />
      )}
    </Page>
  )
}
