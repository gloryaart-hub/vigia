import { useState } from 'react'
import { Check } from 'lucide-react'
import { ChannelSettings, channelErrors } from '../../components/ChannelSettings'
import { useStore } from '../../data/store'
import { StepShell } from './StepShell'

export function StepAlerts({ next, back }: { next: () => void; back: () => void }) {
  const { settings } = useStore()
  const [tried, setTried] = useState(false)
  const errors = channelErrors(settings)

  const submit = () => {
    setTried(true)
    if (errors.phone || errors.quiet) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], .hint--error')?.focus())
      return
    }
    next()
  }

  return (
    <StepShell
      title="How should we alert you?"
      intro="Choose as many ways as you like. For now every alert comes to you. You can share them with your team from the dashboard."
      onSubmit={submit}
      onBack={back}
      nextLabel="Go to the dashboard"
      nextIcon={<Check aria-hidden />}
    >
      <ChannelSettings showErrors={tried} first />
    </StepShell>
  )
}
