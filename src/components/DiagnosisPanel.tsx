import { useEffect, useId, useRef, useState } from 'react'
import { Check, Copy, RotateCw, Stethoscope, X } from 'lucide-react'
import { Button } from './Button'
import { Alert } from './Feedback'
import { formatTime, type Item } from '../data/agency'
import { diagnose, messageFor } from '../data/diagnosis'
import './DiagnosisPanel.css'

export const diagnosisOf = (item: Item) =>
  item.cause
    ? diagnose(item.cause, {
        host: item.site.address.host,
        domain: item.site.address.domain,
        main: item.site.main?.label ?? 'the main website',
      })
    : null

const TIME = 2200
/** Already worked out since the app opened, so it isn't repeated every time. */
const ready = new Map<string, Date>()

const SURE = { likely: 'Likely, not certain', unsure: 'Not sure' }

/** What is probably wrong with a site that stopped loading, and what to do about it. */
export function DiagnosisPanel({ item, level = 3 }: { item: Item; level?: 2 | 3 }) {
  const [copied, setCopied] = useState(false)
  const ongoing = item.state === 'now'
  const [at, setAt] = useState<Date | null>(() => ready.get(item.id) ?? (ongoing ? null : new Date()))
  const [failed, setFailed] = useState(false)
  const [run, setRun] = useState(0)
  const message = useRef<HTMLTextAreaElement>(null)
  const [manual, setManual] = useState(false)
  const titleId = useId()
  const loading = !at && !failed
  const d = diagnosisOf(item)

  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => {
      if (!navigator.onLine) return setFailed(true)
      const now = new Date()
      ready.set(item.id, now)
      setAt(now)
    }, TIME)
    return () => clearTimeout(t)
  }, [loading, run, item.id])

  useEffect(() => {
    if (manual) message.current?.select()
  }, [manual])

  if (!d) return null
  const Title = `h${level}` as const
  const text = messageFor(d, item.site.label, formatTime(item.at))

  const again = () => {
    ready.delete(item.id)
    setFailed(false)
    setAt(null)
    setRun((n) => n + 1)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 4000)
    } catch {
      setManual(true)
    }
  }

  return (
    <section className="diagnosis" aria-labelledby={titleId} aria-busy={loading}>
      <header className="diagnosis__head">
        <Stethoscope aria-hidden />
        <Title className="t-strong" id={titleId}>
          {ongoing ? 'What’s probably wrong' : 'What it probably was'}
        </Title>
      </header>

      {loading ? (
        <div className="diagnosis__body" role="status">
          <p className="t-body">Putting together what we saw…</p>
          <div className="diagnosis__wait" aria-hidden>
            <span className="skeleton" />
            <span className="skeleton" />
            <span className="skeleton skeleton--short" />
          </div>
        </div>
      ) : failed ? (
        <div className="diagnosis__body">
          <Alert status="error" title="We couldn’t work it out">
            You seem to be offline. Check your connection and try again.
          </Alert>
          <div>
            <Button variant="outline" iconLeft={<RotateCw aria-hidden />} onClick={again}>
              Try again
            </Button>
          </div>
        </div>
      ) : (
        <div className="diagnosis__body diagnosis__body--in">
          <p className="diagnosis__answer">{d.short.charAt(0).toUpperCase() + d.short.slice(1)}</p>
          <p className="t-body">{d.summary}</p>

          <div className="diagnosis__part">
            <p className="t-label">
              Why we think so <span className="diagnosis__sure">{SURE[d.sure]}</span>
            </p>
            <ul className="diagnosis__seen">
              {d.seen.map((s) => (
                <li key={s.what}>
                  {s.ok ? <Check className="diagnosis__ok" aria-hidden /> : <X className="diagnosis__bad" aria-hidden />}
                  <span>
                    <span className="sr-only">{s.ok ? 'Works. ' : 'Problem. '}</span>
                    <span className="wrap-any">{s.what}:</span> {s.found.charAt(0).toLowerCase() + s.found.slice(1)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {ongoing && (
            <div className="diagnosis__part">
              <p className="t-label">What to do</p>
              <ol className="diagnosis__steps">
                {d.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          )}

          <details className="diagnosis__tech">
            <summary className="t-label">For whoever fixes it: technical details</summary>
            <ul>
              {d.technical.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </details>

          {ongoing && (
            <>
              {manual && (
                <textarea ref={message} className="diagnosis__message" aria-label="Message to copy" readOnly rows={8} value={text} />
              )}
              <p className="t-body">
                <span className="t-strong">{d.who}</span> can fix it.
              </p>
              <div className="diagnosis__actions">
                <Button variant="outline" iconLeft={copied ? <Check aria-hidden /> : <Copy aria-hidden />} onClick={copy}>
                  {copied ? 'Copied' : 'Copy a message to send'}
                </Button>
                <Button variant="transparent" iconLeft={<RotateCw aria-hidden />} onClick={again}>
                  Look again
                </Button>
                <span className="sr-only" role="status">
                  {copied && 'Message copied'}
                </span>
              </div>
            </>
          )}
          <p className="t-caption">
            Worked out automatically{ongoing && at ? ` at ${formatTime(at)}` : ''}, from what we see from outside. We can’t look
            inside the server. Sample diagnosis.
          </p>
        </div>
      )}
    </section>
  )
}
