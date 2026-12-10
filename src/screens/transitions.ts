import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, type Location } from 'react-router-dom'
import '../styles/transitions.css'

const MENU = ['dashboard', 'websites', 'alerts', 'people', 'settings']
const TABS = [['alerts', 'solved', 'false-alarms'], ['people', 'alerts'], ['settings', 'alerts', 'account'], ['setup', 'website', 'alerts']]

/** Which way the new page comes in: down the menu, into a website, to the next tab… */
function direction(from: string, to: string) {
  const a = from.split('/').filter(Boolean)
  const b = to.split('/').filter(Boolean)
  if (a[0] === b[0]) {
    const tabs = TABS.find((t) => t[0] === a[0])
    if (tabs) {
      const at = (x: string | undefined) => Math.max(0, tabs.indexOf(x ?? ''))
      return at(b[1]) >= at(a[1]) ? 'tab-next' : 'tab-previous'
    }
    return b.length >= a.length ? 'in' : 'out'
  }
  const i = MENU.indexOf(a[0])
  const j = MENU.indexOf(b[0])
  if (i === -1 || j === -1) return 'open'
  return j > i ? 'down' : 'up'
}

/** The place being shown. Changes a moment after the real one, so the browser can animate between both. */
export function useAnimatedLocation(): Location {
  const location = useLocation()
  const [shown, setShown] = useState(location)
  const latest = useRef(location)

  useLayoutEffect(() => {
    latest.current = location
  }, [location])

  useEffect(() => {
    if (location.key === shown.key && location.pathname === shown.pathname) return
    const apply = () => flushSync(() => setShown(latest.current))
    const still =
      location.pathname === shown.pathname ||
      document.visibilityState === 'hidden' ||
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) {
      setShown(location)
      return
    }
    document.documentElement.dataset.nav = direction(shown.pathname, location.pathname)
    const t = document.startViewTransition(apply)
    // Skipped when another one starts. The page still changes.
    t.ready.catch(() => {})
    t.finished.catch(() => {})
    t.updateCallbackDone.catch(() => {})
    // Only a new place starts a transition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location])

  return shown
}
