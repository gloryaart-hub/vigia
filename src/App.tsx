import { useState, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider, useStore } from './data/store'
import { AlertsPage } from './screens/app/Alerts'
import { AppShell } from './screens/app/AppShell'
import { Dashboard } from './screens/app/Dashboard'
import { PeoplePage } from './screens/app/People'
import { SettingsPage } from './screens/app/Settings'
import { WebsiteDetail } from './screens/app/WebsiteDetail'
import { WebsitesPage } from './screens/app/Websites'
import { CreateAccount } from './screens/auth/CreateAccount'
import { ResetPassword } from './screens/auth/ResetPassword'
import { SignIn } from './screens/auth/SignIn'
import { Onboarding } from './screens/onboarding/Onboarding'
import { useAnimatedLocation } from './screens/transitions'

const useStartPath = () => {
  const { signedIn, setupDone } = useStore()
  return !signedIn ? '/sign-in' : setupDone ? '/dashboard' : '/setup'
}

// Both keep the screen in place until the next one takes over.
function Guest({ children }: { children: ReactNode }) {
  const { signedIn } = useStore()
  const start = useStartPath()
  const [before] = useState(signedIn)
  return (
    <>
      {!before && children}
      {signedIn && <Navigate to={start} replace />}
    </>
  )
}

function Member({ children }: { children: ReactNode }) {
  const { signedIn } = useStore()
  const [before] = useState(signedIn)
  return (
    <>
      {before && children}
      {!signedIn && <Navigate to="/sign-in" replace />}
    </>
  )
}

function Start() {
  return <Navigate to={useStartPath()} replace />
}

function Screens() {
  return (
    <Routes location={useAnimatedLocation()}>
      <Route path="/sign-in" element={<Guest><SignIn /></Guest>} />
      <Route path="/create-account" element={<Guest><CreateAccount /></Guest>} />
      <Route path="/reset-password" element={<Guest><ResetPassword /></Guest>} />
      <Route path="/setup/:step?" element={<Member><Onboarding /></Member>} />
      <Route element={<Member><AppShell /></Member>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/websites" element={<WebsitesPage />} />
        <Route path="/websites/:id" element={<WebsiteDetail />} />
        <Route path="/alerts/:tab?" element={<AlertsPage />} />
        <Route path="/people/:tab?" element={<PeoplePage />} />
        <Route path="/settings/:tab?" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Start />} />
    </Routes>
  )
}

export function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Screens />
      </HashRouter>
    </StoreProvider>
  )
}
