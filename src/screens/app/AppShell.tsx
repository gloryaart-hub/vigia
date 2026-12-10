import { createContext, useContext, useLayoutEffect, useState } from 'react'
import { Bell, Globe, LayoutDashboard, LogOut, Settings, Users } from 'lucide-react'
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { Ambient } from '../../components/Ambient'
import { ButtonIcon } from '../../components/Button'
import { Avatar } from '../../components/Feedback'
import { Logo, LogoIcon } from '../../components/Logo'
import { ToastProvider } from '../../components/Toasts'
import { AgencyProvider, useAgency } from '../../data/agency'
import { useStore } from '../../data/store'
import { AddWebsite } from './AddWebsite'
import { AlertDrawer } from './AlertDrawer'
import { Splash } from './Splash'
import './App.css'

interface Shell {
  /** Opens the details of an alert, a date or a past problem. */
  openItem: (id: string) => void
  /** Opens the form to add an address, for a client or for a new one. */
  addWebsite: (clientId?: string) => void
}

const Ctx = createContext<Shell>({ openItem: () => {}, addWebsite: () => {} })
export const useShell = () => useContext(Ctx)

const MENU = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/websites', label: 'Websites', icon: Globe },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/people', label: 'People', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/** Each icon and name is drawn over the mark that slides between pages. */
const part = (name: string, to: string) => ({ viewTransitionName: `menu-${name}${to.replace('/', '-')}` })

function Menu() {
  const { me, account, signOut } = useStore()
  const { open } = useAgency()
  return (
    <aside className="menu">
      <div className="menu__brand">
        <Logo size="sm" />
        <LogoIcon className="menu__mark" />
      </div>
      <nav aria-label="Main menu">
        <ul className="menu__list">
          {MENU.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className="menu__item" title={label}>
                <span className="menu__icon" style={part('icon', to)} aria-hidden>
                  <Icon />
                </span>
                <span className="menu__label" style={part('label', to)}>
                  {label}
                </span>
                {to === '/alerts' && open.length > 0 && (
                  <span className="badge" style={part('badge', to)}>
                    {open.length}
                    <span className="sr-only"> open</span>
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="menu__foot">
        <div className="menu__account">
          <Avatar name={me.name} photo={me.photo} />
          <div className="menu__who">
            <p className="t-label">{me.name}</p>
            <p className="t-caption">{account?.agency ?? me.email}</p>
          </div>
          <ButtonIcon size="sm" label="Sign out" icon={<LogOut aria-hidden />} onClick={signOut} />
        </div>
      </div>
    </aside>
  )
}

/** Part of the light is red while something needs someone. */
function Light() {
  const { open } = useAgency()
  return <Ambient alert={open.some((i) => i.state === 'now')} />
}

export function AppShell() {
  const { setupDone } = useStore()
  const { pathname } = useLocation()
  const [itemId, setItemId] = useState<string | null>(null)
  const [adding, setAdding] = useState<{ clientId?: string } | null>(null)
  // Only when the app opens on the dashboard, not when moving around.
  const [opening, setOpening] = useState<'loading' | 'leaving' | 'done'>(pathname === '/dashboard' ? 'loading' : 'done')
  useLayoutEffect(() => {
    document.getElementById('main')?.scrollTo(0, 0)
  }, [pathname])
  if (!setupDone) return <Navigate to="/setup" replace />
  return (
    <AgencyProvider>
      <ToastProvider>
        <Ctx value={{ openItem: setItemId, addWebsite: (clientId) => setAdding({ clientId }) }}>
          <Light />
          <div className={`app ${opening === 'loading' ? 'app--loading' : ''}`} inert={opening === 'loading'}>
            <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
              Skip to the content
            </a>
            <Menu />
            <main className="app__main" id="main" tabIndex={-1}>
              {opening !== 'loading' && <Outlet />}
            </main>
          </div>
          {opening !== 'done' && <Splash onLeave={() => setOpening('leaving')} onDone={() => setOpening('done')} />}
          {itemId && <AlertDrawer key={itemId} id={itemId} onClose={() => setItemId(null)} />}
          {adding && <AddWebsite clientId={adding.clientId} onClose={() => setAdding(null)} />}
        </Ctx>
      </ToastProvider>
    </AgencyProvider>
  )
}
