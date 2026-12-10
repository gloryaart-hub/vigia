import { useId, useRef, useState, type FormEvent } from 'react'
import { RadioCards } from './Choice'
import { Dialog } from './Dialog'
import { Dropdown } from './Dropdown'
import { Field } from './Field'
import { Button } from './Button'
import { isEmail } from '../data/model'
import { useStore } from '../data/store'

const ROLES = ['Web developer', 'Hosting company', 'The client', 'Freelancer', 'Someone else'].map((r) => ({
  value: r,
  label: r,
}))

/** Adds someone who can receive alerts, from the agency or from outside. */
export function PersonDrawer({ onClose, onAdded }: { onClose: () => void; onAdded: (id: string, name: string) => void }) {
  const { everyone, addPerson } = useStore()
  const formId = useId()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [outside, setOutside] = useState(false)
  const [role, setRole] = useState(ROLES[0].value)
  const [tried, setTried] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const nameError = name.trim() ? null : 'Enter their name.'
  const emailError = !isEmail(email)
    ? 'Enter their email, like name@company.com.'
    : everyone.some((p) => p.email.toLowerCase() === email.trim().toLowerCase())
      ? 'Someone in the list already uses this email.'
      : null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (nameError) return nameRef.current?.focus()
    if (emailError) return emailRef.current?.focus()
    const id = addPerson({ name: name.trim(), email: email.trim(), outside, role: outside ? role : '' })
    onAdded(id, name.trim())
  }

  return (
    <Dialog
      title="Add a person"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button submit form={formId}>
            Add this person
          </Button>
        </>
      }
    >
      <form id={formId} className="stack" onSubmit={submit} noValidate>
        <RadioCards
          legend="Where do they work?"
          value={outside ? 'outside' : 'agency'}
          onChange={(v) => setOutside(v === 'outside')}
          options={[
            { value: 'agency', label: 'At the agency', detail: 'Someone on your team' },
            { value: 'outside', label: 'Outside the agency', detail: 'Developer, hosting company, client…' },
          ]}
        />
        <Field
          label="Name"
          autoComplete="off"
          inputRef={nameRef}
          value={name}
          error={tried ? nameError : null}
          onChange={(e) => setName(e.target.value)}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="off"
          inputRef={emailRef}
          value={email}
          error={tried ? emailError : null}
          hint={outside ? 'Alerts reach them here. They only see the ones you give them.' : undefined}
          onChange={(e) => setEmail(e.target.value)}
        />
        {outside && <Dropdown label="What do they do?" value={role} options={ROLES} onChange={setRole} />}
      </form>
    </Dialog>
  )
}
