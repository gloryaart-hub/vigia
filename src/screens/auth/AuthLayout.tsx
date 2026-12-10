import { useEffect, useState, type ReactNode } from 'react'
import { Bell, BellOff, CloudOff, MapPin, RotateCw } from 'lucide-react'
import { ButtonGroup } from '../../components/Choice'
import { Timeline, type TimelineEntry } from '../../components/Timeline'
import { Ambient } from '../../components/Ambient'
import { Logo, LogoIcon } from '../../components/Logo'
import './Auth.css'

type Story = 'down' | 'false'

const START: TimelineEntry[] = [
  {
    icon: <CloudOff />,
    title: 'The site doesn’t load',
    detail: 'First check, from Madrid',
    aside: '10:42',
    tone: 'warning',
  },
  {
    icon: <RotateCw />,
    title: 'We wait and try again',
    detail: 'Still not loading',
    aside: '10:43',
    tone: 'warning',
  },
]

const STORIES: Record<Story, TimelineEntry[]> = {
  down: [
    ...START,
    {
      icon: <MapPin />,
      title: 'We try from Frankfurt',
      detail: 'It doesn’t load there either',
      aside: '10:45',
      tone: 'error',
    },
    {
      icon: <Bell />,
      title: 'Marta gets the alert',
      detail: 'By email and Slack, with what we found',
      aside: '10:45',
      tone: 'primary',
    },
  ],
  false: [
    ...START,
    {
      icon: <MapPin />,
      title: 'We try from Frankfurt',
      detail: 'It loads fine, and so does Madrid now',
      aside: '10:45',
      tone: 'success',
    },
    {
      icon: <BellOff />,
      title: 'No alert sent',
      detail: 'It was a short glitch, so nobody is interrupted',
      aside: '10:45',
      tone: 'neutral',
    },
  ],
}

const STEP_MS = 900

function Showcase() {
  const [story, setStory] = useState<Story>('down')
  const entries = STORIES[story]
  const [shown, setShown] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? entries.length : 1,
  )

  // Plays once. Choosing the other example plays it again.
  useEffect(() => {
    if (shown >= entries.length) return
    const t = setTimeout(() => setShown((n) => n + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [shown, entries.length])

  const pick = (next: string) => {
    setStory(next as Story)
    setShown(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 4 : 1)
  }

  return (
    <aside className="auth__showcase" aria-label="How Vigía checks a site">
      <LogoIcon className="auth__beams" />
      <div className="auth__showcase-inner">
        <h2 className="t-h4">We make sure a site is really down before we alert you</h2>
        <div className="auth__card">
          <ButtonGroup
            label="Choose an example"
            value={story}
            onChange={pick}
            options={[
              { value: 'down', label: 'Site is down', icon: <Bell aria-hidden /> },
              { value: 'false', label: 'False alarm', icon: <BellOff aria-hidden /> },
            ]}
          />
          <div className="auth__story" key={story}>
            <Timeline label={`Example: ${story === 'down' ? 'site is down' : 'false alarm'}`} entries={entries.slice(0, shown)} />
          </div>
        </div>
      </div>
    </aside>
  )
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <Ambient />
      <main className="auth__main">
        <div className="auth__brand">
          <Logo size="lg" />
        </div>
        <div className="auth__form">{children}</div>
        <p className="auth__demo t-caption">
          This is a demo. Nothing you type leaves this computer, so please don’t use a real password.
        </p>
      </main>
      <Showcase />
    </div>
  )
}
