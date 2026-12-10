import type { FormEvent, ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../../components/Button'
import { usePage } from '../usePage'

interface StepShellProps {
  title: string
  intro: ReactNode
  children: ReactNode
  onSubmit: () => void
  onBack?: () => void
  nextLabel?: string
  nextIcon?: ReactNode
}

export function StepShell({
  title,
  intro,
  children,
  onSubmit,
  onBack,
  nextLabel = 'Continue',
  nextIcon = <ArrowRight aria-hidden />,
}: StepShellProps) {
  const heading = usePage(title)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }
  return (
    <form className="step" onSubmit={submit} noValidate>
      <div className="step__scroll">
        <div className="step__content">
          <header className="step__intro">
            <h1 className="t-h5" ref={heading} tabIndex={-1}>
              {title}
            </h1>
            <p className="t-body c-caption measure">{intro}</p>
          </header>
          {children}
        </div>
      </div>
      <footer className="step__footer">
        <div className="step__footer-inner">
          {onBack && (
            <Button variant="outline" size="lg" iconLeft={<ArrowLeft aria-hidden />} onClick={onBack}>
              Back
            </Button>
          )}
          <span className="step__spacer" />
          <Button submit size="lg" iconRight={nextIcon}>
            {nextLabel}
          </Button>
        </div>
      </footer>
    </form>
  )
}
