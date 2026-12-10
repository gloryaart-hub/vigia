import { useState } from 'react'
import { Check, LayoutDashboard } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Feedback'
import { Ambient } from '../../components/Ambient'
import { Logo } from '../../components/Logo'
import { Button } from '../../components/Button'
import { useStore } from '../../data/store'
import { STEPS, firstUnfinished, websiteSummary } from './steps'
import { StepWebsite } from './StepWebsite'
import { StepAlerts } from './StepAlerts'
import './Onboarding.css'

function Sidebar({ current }: { current: number }) {
  const { draft, me, account, signOut } = useStore()
  const open = Math.min(draft.reached, firstUnfinished(draft))
  return (
    <aside className="setup__side">
      <Logo size="sm" />
      <div className="setup__side-intro">
        <p className="t-strong">Set up Vigía</p>
        <p className="t-body c-caption">
          <span className="setup__count">
            Step {current + 1} of {STEPS.length}.{' '}
          </span>
          About a minute. You can change everything later.
        </p>
      </div>
      <nav aria-label="Setup steps" className="setup__nav">
        <ol className="steps">
          {STEPS.map((step, i) => {
            const isCurrent = i === current
            const done = i < open && !isCurrent
            const canOpen = i <= open && !isCurrent
            const state = isCurrent ? 'current' : done ? 'done' : 'next'
            const body = (
              <>
                <span className="steps__node" aria-hidden>
                  {done ? <Check /> : i + 1}
                </span>
                <span className="steps__text">
                  <span className="steps__title">
                    {step.title}
                    {done && <span className="sr-only"> (finished)</span>}
                  </span>
                  <span className="t-caption wrap-any">{done ? websiteSummary(draft) : step.hint}</span>
                </span>
              </>
            )
            return (
              <li
                key={step.slug}
                className={`steps__item steps__item--${state} ${i < open ? 'steps__item--passed' : ''}`}
              >
                {canOpen ? (
                  <Link className="steps__row steps__row--link" to={`/setup/${step.slug}`}>
                    {body}
                  </Link>
                ) : (
                  <span className="steps__row" aria-current={isCurrent ? 'step' : undefined}>
                    {body}
                  </span>
                )}
              </li>
            )
          })}
          <li className="steps__item steps__item--end">
            <span className="steps__row">
              <span className="steps__node" aria-hidden>
                <LayoutDashboard />
              </span>
              <span className="steps__text">
                <span className="steps__title">Your dashboard</span>
                <span className="t-caption">All your websites, day by day</span>
              </span>
            </span>
          </li>
        </ol>
      </nav>
      <div className="setup__account">
        <Avatar name={me.name} photo={me.photo} />
        <div className="setup__account-text">
          <p className="t-label">{me.name}</p>
          <p className="t-caption">{account?.agency ?? me.email}</p>
        </div>
        <Button variant="transparent" size="sm" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </aside>
  )
}

export function Onboarding() {
  const { step } = useParams()
  const { draft, setupDone, updateDraft, finishSetup } = useStore()
  const navigate = useNavigate()
  const index = STEPS.findIndex((s) => s.slug === step)

  // Finishing keeps this screen in place until the dashboard takes over.
  const [wasDone] = useState(setupDone)
  if (wasDone) return <Navigate to="/dashboard" replace />
  const open = Math.min(draft.reached, firstUnfinished(draft))
  if (!setupDone && (index === -1 || index > open)) {
    return <Navigate to={`/setup/${STEPS[open].slug}`} replace />
  }

  const goTo = (i: number) => {
    updateDraft((d) => ({ ...d, reached: Math.max(d.reached, i) }))
    navigate(`/setup/${STEPS[i].slug}`)
  }

  return (
    <div className="setup">
      {setupDone && <Navigate to="/dashboard" replace />}
      <Ambient />
      <Sidebar current={index} />
      <main className="setup__main">
        {index === 0 && <StepWebsite next={() => goTo(1)} />}
        {index === 1 && <StepAlerts next={finishSetup} back={() => goTo(0)} />}
      </main>
    </div>
  )
}
