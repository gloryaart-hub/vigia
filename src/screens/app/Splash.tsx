import { useEffect, useState } from 'react'
import { LogoIcon } from '../../components/Logo'
import { plural } from '../../data/model'
import { useAgency } from '../../data/agency'
import './Splash.css'

const TIME = 1900
const LEAVE = 320

/** Shown for a moment when the app opens on the dashboard. */
export function Splash({ onLeave, onDone }: { onLeave: () => void; onDone: () => void }) {
  const { sites } = useAgency()
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const steps = [`Looking at ${plural(sites.length, 'address', 'addresses')}`, 'Checking certificates and domains', 'Putting your calendar together']

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), TIME / 3),
      setTimeout(() => setStep(2), (TIME * 2) / 3),
      setTimeout(() => {
        setLeaving(true)
        onLeave()
      }, TIME),
      setTimeout(onDone, TIME + LEAVE),
    ]
    return () => timers.forEach(clearTimeout)
    // Runs once, when the app opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`splash ${leaving ? 'splash--leaving' : ''}`} role="status">
      <LogoIcon className="splash__icon" />
      <p className="sr-only">Opening your dashboard</p>
      <p className="splash__step t-body" key={step} aria-hidden>
        {steps[step]}
      </p>
      <div className="splash__bar" aria-hidden>
        <span />
      </div>
    </div>
  )
}
