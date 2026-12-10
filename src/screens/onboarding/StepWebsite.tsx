import { useEffect, useRef, useState } from 'react'
import { CalendarClock, CircleCheck, LockKeyhole } from 'lucide-react'
import { AddressFields, addressErrors, cleanAddress } from '../../components/AddressFields'
import { Field } from '../../components/Field'
import { Alert } from '../../components/Feedback'
import { formatDate, parseAddress, sampleResult, type ParsedAddress, type SampleResult } from '../../data/model'
import { useStore } from '../../data/store'
import { StepShell } from './StepShell'
function Result({ address }: { address: ParsedAddress }) {
  const [result, setResult] = useState<SampleResult | null>(null)

  useEffect(() => {
    setResult(null)
    const t = setTimeout(() => setResult(sampleResult(address)), 1100)
    return () => clearTimeout(t)
    // Only the host changes the result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address.host])

  return (
    <div aria-live="polite" aria-busy={!result}>
      {!result ? (
        <div className="result">
          <p className="t-label">Looking at {address.label}…</p>
          <div className="result__facts" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="result__fact">
                <span className="skeleton skeleton--short" />
                <span className="skeleton" />
              </div>
            ))}
          </div>
        </div>
      ) : !result.loads ? (
        <Alert status="warning" title={`We couldn’t open ${address.label}`}>
          Check the spelling. If it’s right, you can continue and we’ll keep trying.
        </Alert>
      ) : (
        <div className="result">
          <p className="t-label wrap-any">What we found for {address.label}</p>
          <dl className="result__facts">
            <div className="result__fact">
              <dt className="t-caption">Website</dt>
              <dd className="result__value result__value--good">
                <CircleCheck aria-hidden />
                Loads fine
              </dd>
            </div>
            <div className="result__fact">
              <dt className="t-caption">Security certificate until</dt>
              <dd className="result__value">
                <LockKeyhole aria-hidden />
                {formatDate(result.certificateUntil)}
              </dd>
            </div>
            <div className="result__fact">
              <dt className="t-caption">Domain renews on</dt>
              <dd className="result__value">
                <CalendarClock aria-hidden />
                {formatDate(result.domainUntil)}
              </dd>
            </div>
          </dl>
          <p className="t-caption">Sample data: this demo doesn’t connect to the real website.</p>
        </div>
      )}
    </div>
  )
}

export function StepWebsite({ next }: { next: () => void }) {
  const { draft, updateDraft } = useStore()
  const main = draft.addresses[0]
  const [tried, setTried] = useState(false)
  const [left, setLeft] = useState(false)
  const [checked, setChecked] = useState(main.value)
  const root = useRef<HTMLDivElement>(null)

  // Look the address up once the person stops typing.
  useEffect(() => {
    const t = setTimeout(() => setChecked(main.value), 600)
    return () => clearTimeout(t)
  }, [main.value])

  const setValue = (typed: string) => {
    const value = cleanAddress(typed)
    updateDraft((d) => ({ ...d, addresses: d.addresses.map((a) => (a.kind === 'main' ? { ...a, value } : a)) }))
  }

  const clientError = draft.client.trim() ? null : 'Enter the client’s name.'
  const errors = addressErrors(draft.addresses)

  const submit = () => {
    setTried(true)
    if (clientError || Object.keys(errors).length) {
      requestAnimationFrame(() => root.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
      return
    }
    next()
  }

  const parsed = parseAddress(checked)

  return (
    <StepShell
      title="Add your first website"
      intro="Start with one client. You can add the rest later."
      onSubmit={submit}
    >
      <div className="stack" ref={root}>
        <Field
          label="Client name"
          hint="We’ll keep all their websites together under this name."
          autoComplete="off"
          value={draft.client}
          error={tried ? clientError : null}
          onChange={(e) => updateDraft((d) => ({ ...d, client: e.target.value }))}
        />
        <Field
          label="Main website"
          prefix="https://"
          placeholder="client.com"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          value={main.value}
          error={tried || (left && main.value.trim()) ? errors[main.id] : null}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setLeft(true)}
        />
        {'ok' in parsed && <Result address={parsed.ok} />}
        <section className="group group--next" aria-labelledby="extras-title">
          <div className="group__head">
            <h2 id="extras-title" className="t-strong">
              Does this client have other addresses?
            </h2>
            <p className="t-body c-caption measure">Optional. Each one gets its own checks.</p>
          </div>
          <AddressFields
            list={draft.addresses}
            onChange={(change) => updateDraft((d) => ({ ...d, addresses: change(d.addresses) }))}
            errors={errors}
            showAll={tried}
          />
        </section>
      </div>
    </StepShell>
  )
}