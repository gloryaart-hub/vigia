import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ME,
  newDraft,
  newId,
  newSettings,
  type Account,
  type AlertKind,
  type Assign,
  type Client,
  type ClientAddress,
  type Draft,
  type Person,
  type RenewalMode,
  type Settings,
  type WatchedAddress,
} from './model'
import { MY_PHOTO, SAMPLE_ADDRESSES, SAMPLE_ASSIGN, SAMPLE_CLIENTS, SAMPLE_PEOPLE, SAMPLE_SITE_ASSIGN, SAMPLE_USER } from './sample'

// Passwords are never stored: this is a demo with no server behind it.
const KEY = 'vigia-demo:v2'

export interface AlertRecord {
  /** Given to other people, only for this alert. Nobody when empty. */
  assignees?: string[]
  /** Someone said "I'm on it". */
  takenBy?: string
  /** When it was solved. */
  solvedAt?: number
}

interface DemoState {
  account: Account | null
  signedIn: boolean
  setupDone: boolean
  draft: Draft
  settings: Settings
  clients: Client[]
  addresses: ClientAddress[]
  people: Person[]
  /** Per client. Anything missing uses the agency setting. */
  clientAssign: Record<string, Partial<Assign>>
  /** Per website. Anything missing uses the client's. */
  siteAssign: Record<string, Partial<Assign>>
  /** New names for clients. */
  clientNames: Record<string, string>
  /** How a certificate renews, when the person corrected it. By host. */
  certificateModes: Record<string, RenewalMode>
  paused: string[]
  /** Sample things the person removed. */
  removed: string[]
  sample: boolean
  alerts: Record<string, AlertRecord>
  /** Renewals marked as done, with the moment. Key: certificate:host or domain:name */
  renewed: Record<string, number>
  tipsDone: string[]
  welcomed: boolean
}

const fresh = (): DemoState => ({
  account: null,
  signedIn: false,
  setupDone: false,
  draft: newDraft(),
  settings: newSettings(),
  clients: [],
  addresses: [],
  people: [],
  clientAssign: {},
  siteAssign: {},
  clientNames: {},
  certificateModes: {},
  paused: [],
  removed: [],
  sample: true,
  alerts: {},
  renewed: {},
  tipsDone: [],
  welcomed: false,
})

/** Older saved data had one person per alert. */
const asList = (v: unknown): string[] => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : [])
const upgrade = (x: object) =>
  Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v === undefined ? undefined : asList(v)]))

/** Each account keeps its own data, so signing in with another one doesn't erase it. */
const placeOf = (email: string) => `${KEY}:${email.toLowerCase()}`

function park(s: DemoState) {
  try {
    if (s.account) localStorage.setItem(placeOf(s.account.email), JSON.stringify({ ...s, signedIn: false }))
  } catch {
    // Without storage, only the current account is kept.
  }
}

const isSampleUser = (email: string) => email.toLowerCase() === SAMPLE_USER.email

/** Jane already finished setting up, so she goes straight to her dashboard. */
const sampleUser = (): DemoState => ({
  ...fresh(),
  account: SAMPLE_USER,
  setupDone: true,
  welcomed: true,
  tipsDone: ['people', 'watch', 'more'],
})

function hasPlace(email: string) {
  try {
    return localStorage.getItem(placeOf(email)) !== null
  } catch {
    return false
  }
}

function load(place = KEY): DemoState {
  try {
    const saved = localStorage.getItem(place)
    if (!saved) return fresh()
    const s = { ...fresh(), ...JSON.parse(saved) }
    return {
      ...s,
      settings: { ...s.settings, assign: upgrade(s.settings.assign) as Assign },
      clientAssign: Object.fromEntries(Object.entries(s.clientAssign).map(([c, v]) => [c, upgrade(v as object)])),
      alerts: Object.fromEntries(
        Object.entries(s.alerts as Record<string, AlertRecord & { taken?: boolean; assignee?: string }>).map(
          ([id, { taken, assignee, ...rest }]) => [
            id,
            {
              ...rest,
              ...(assignee ? { assignees: [assignee] } : {}),
              ...(taken ? { takenBy: assignee ?? ME } : {}),
            },
          ],
        ),
      ),
    }
  } catch {
    return fresh()
  }
}

interface Store extends DemoState {
  me: Person
  /** Everyone who can receive alerts, the signed-in person first. */
  everyone: Person[]
  allClients: Client[]
  allAddresses: ClientAddress[]
  assignFor: (clientId: string) => Assign
  assignForSite: (siteId: string, clientId: string) => Assign
  createAccount: (a: Account) => void
  /** Whether someone can sign in with this email. */
  knows: (email: string) => boolean
  signIn: (email: string) => void
  signOut: () => void
  updateDraft: (change: (d: Draft) => Draft) => void
  updateSettings: (change: (s: Settings) => Settings) => void
  finishSetup: () => void
  startOver: () => void
  addAddresses: (client: { id: string } | { name: string }, list: WatchedAddress[]) => void
  removeAddress: (id: string) => void
  togglePaused: (id: string) => void
  addPerson: (p: Omit<Person, 'id'>) => string
  removePerson: (id: string) => void
  setClientAssign: (clientId: string, kind: AlertKind, people: string[]) => void
  setSiteAssign: (siteId: string, kind: AlertKind, people: string[]) => void
  renameClient: (id: string, name: string) => void
  removeClient: (id: string) => void
  setCertificateMode: (host: string, mode: RenewalMode) => void
  updateAlert: (id: string, change: AlertRecord) => void
  renew: (key: string, alertId: string) => void
  undoRenew: (key: string, alertId: string) => void
  finishTip: (id: string) => void
  welcome: () => void
  setSample: (on: boolean) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(() => load())

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      // Storage can be blocked. The demo still works until the window closes.
    }
  }, [state])

  const patch = useCallback((change: (s: DemoState) => Partial<DemoState>) => {
    setState((s) => ({ ...s, ...change(s) }))
  }, [])

  const actions = useMemo(
    () => ({
      createAccount: (account: Account) =>
        setState((s) => {
          park(s)
          return { ...fresh(), account, signedIn: true }
        }),
      signIn: (email: string) =>
        setState((s) => {
          if (s.account?.email.toLowerCase() === email.toLowerCase()) return { ...s, signedIn: true }
          park(s)
          if (hasPlace(email)) return { ...load(placeOf(email)), signedIn: true }
          return { ...sampleUser(), signedIn: true }
        }),
      signOut: () => patch(() => ({ signedIn: false })),
      updateDraft: (change: (d: Draft) => Draft) => patch((s) => ({ draft: change(s.draft) })),
      updateSettings: (change: (x: Settings) => Settings) => patch((s) => ({ settings: change(s.settings) })),
      finishSetup: () =>
        patch((s) => {
          const id = newId()
          const addedAt = Date.now()
          return {
            setupDone: true,
            welcomed: false,
            clients: [{ id, name: s.draft.client.trim() }, ...s.clients],
            addresses: [...s.draft.addresses.map((x) => ({ ...x, id: newId(), clientId: id, addedAt })), ...s.addresses],
          }
        }),
      startOver: () => setState((s) => ({ ...fresh(), account: s.account, signedIn: true })),
      addAddresses: (client: { id: string } | { name: string }, list: WatchedAddress[]) =>
        patch((s) => {
          const id = 'id' in client ? client.id : newId()
          const addedAt = Date.now()
          return {
            clients: 'id' in client ? s.clients : [...s.clients, { id, name: client.name.trim() }],
            addresses: [...s.addresses, ...list.map((x) => ({ ...x, id: newId(), clientId: id, addedAt }))],
          }
        }),
      removeAddress: (id: string) =>
        patch((s) => {
          const addresses = s.addresses.filter((x) => x.id !== id)
          return {
            addresses,
            removed: [...s.removed, id],
            clients: s.clients.filter((c) => addresses.some((x) => x.clientId === c.id)),
          }
        }),
      togglePaused: (id: string) =>
        patch((s) => ({ paused: s.paused.includes(id) ? s.paused.filter((x) => x !== id) : [...s.paused, id] })),
      addPerson: (p: Omit<Person, 'id'>) => {
        const id = newId()
        patch((s) => ({ people: [...s.people, { ...p, id }] }))
        return id
      },
      /** Alerts that only they had go to the signed-in person. */
      removePerson: (id: string) =>
        patch((s) => {
          const swap = <T extends Partial<Assign>>(x: T) =>
            Object.fromEntries(
              Object.entries(x).map(([k, v]) => {
                const left = v.filter((p) => p !== id)
                return [k, v.length && !left.length ? [ME] : left]
              }),
            ) as T
          const swapAll = (x: Record<string, Partial<Assign>>) =>
            Object.fromEntries(Object.entries(x).map(([c, v]) => [c, swap(v)]))
          return {
            people: s.people.filter((p) => p.id !== id),
            removed: [...s.removed, id],
            settings: { ...s.settings, assign: swap(s.settings.assign) },
            clientAssign: swapAll({ ...SAMPLE_ASSIGN, ...s.clientAssign }),
            siteAssign: swapAll({ ...SAMPLE_SITE_ASSIGN, ...s.siteAssign }),
            alerts: Object.fromEntries(
              Object.entries(s.alerts).map(([k, v]) => {
                const left = v.assignees?.filter((p) => p !== id)
                return [
                  k,
                  {
                    ...v,
                    assignees: v.assignees?.length && !left?.length ? [ME] : left,
                    takenBy: v.takenBy === id ? undefined : v.takenBy,
                  },
                ]
              }),
            ),
          }
        }),
      /** For the whole client, so its websites stop having their own. */
      setClientAssign: (clientId: string, kind: AlertKind, people: string[]) =>
        patch((s) => {
          const sites = [...s.addresses, ...SAMPLE_ADDRESSES].filter((x) => x.clientId === clientId).map((x) => x.id)
          const siteAssign = { ...s.siteAssign }
          for (const id of sites) {
            const own = siteAssign[id] ?? SAMPLE_SITE_ASSIGN[id]
            if (!own) continue
            const { [kind]: _gone, ...rest } = own
            siteAssign[id] = rest
          }
          return {
            siteAssign,
            clientAssign: {
              ...s.clientAssign,
              [clientId]: { ...(s.clientAssign[clientId] ?? SAMPLE_ASSIGN[clientId]), [kind]: people },
            },
          }
        }),
      setSiteAssign: (siteId: string, kind: AlertKind, people: string[]) =>
        patch((s) => ({
          siteAssign: {
            ...s.siteAssign,
            [siteId]: { ...(s.siteAssign[siteId] ?? SAMPLE_SITE_ASSIGN[siteId]), [kind]: people },
          },
        })),
      renameClient: (id: string, name: string) =>
        patch((s) => ({ clientNames: { ...s.clientNames, [id]: name.trim() } })),
      removeClient: (id: string) =>
        patch((s) => ({
          clients: s.clients.filter((c) => c.id !== id),
          addresses: s.addresses.filter((x) => x.clientId !== id),
          removed: [...s.removed, id],
        })),
      setCertificateMode: (host: string, mode: RenewalMode) =>
        patch((s) => ({ certificateModes: { ...s.certificateModes, [host]: mode } })),
      updateAlert: (id: string, change: AlertRecord) =>
        patch((s) => ({ alerts: { ...s.alerts, [id]: { ...s.alerts[id], ...change } } })),
      renew: (key: string, alertId: string) =>
        patch((s) => ({
          renewed: { ...s.renewed, [key]: Date.now() },
          alerts: { ...s.alerts, [alertId]: { ...s.alerts[alertId], solvedAt: Date.now() } },
        })),
      undoRenew: (key: string, alertId: string) =>
        patch((s) => {
          const { [key]: _gone, ...renewed } = s.renewed
          return { renewed, alerts: { ...s.alerts, [alertId]: { ...s.alerts[alertId], solvedAt: undefined } } }
        }),
      finishTip: (id: string) => patch((s) => ({ tipsDone: [...new Set([...s.tipsDone, id])] })),
      welcome: () => patch(() => ({ welcomed: true })),
      setSample: (sample: boolean) => patch(() => ({ sample })),
    }),
    [patch],
  )

  const value = useMemo<Store>(() => {
    const me: Person = {
      id: ME,
      name: state.account?.name ?? 'You',
      email: state.account?.email ?? '',
      outside: false,
      role: '',
      photo: MY_PHOTO,
    }
    const kept = <T extends { id: string }>(list: T[]) =>
      state.sample ? list.filter((x) => !state.removed.includes(x.id)) : []
    const sampleAddresses = kept(SAMPLE_ADDRESSES).filter((x) => !state.removed.includes(x.clientId))
    const everyone = [me, ...state.people, ...kept(SAMPLE_PEOPLE)]
    const known = new Set(everyone.map((p) => p.id))
    const allAddresses = [...state.addresses, ...sampleAddresses]
    const named = (c: Client) => ({ ...c, name: state.clientNames[c.id] ?? c.name })
    const sampleClients = kept(SAMPLE_CLIENTS).filter((c) => allAddresses.some((x) => x.clientId === c.id))
    const assignFor = (clientId: string): Assign => {
      const own = state.clientAssign[clientId] ?? SAMPLE_ASSIGN[clientId] ?? {}
      const pick = (k: AlertKind) => (own[k] ?? state.settings.assign[k]).filter((id) => known.has(id))
      return { down: pick('down'), certificate: pick('certificate'), domain: pick('domain') }
    }
    return {
      ...state,
      ...actions,
      me,
      knows: (email) => isSampleUser(email) || state.account?.email.toLowerCase() === email.toLowerCase() || hasPlace(email),
      everyone,
      allClients: [...state.clients, ...sampleClients].map(named),
      allAddresses,
      assignFor,
      assignForSite: (siteId, clientId) => {
        const own = state.siteAssign[siteId] ?? SAMPLE_SITE_ASSIGN[siteId] ?? {}
        const base = assignFor(clientId)
        const pick = (k: AlertKind) => own[k]?.filter((id) => known.has(id)) ?? base[k]
        return { down: pick('down'), certificate: pick('certificate'), domain: pick('domain') }
      },
    }
  }, [state, actions])

  return <Ctx value={value}>{children}</Ctx>
}

export function useStore() {
  const store = useContext(Ctx)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}
