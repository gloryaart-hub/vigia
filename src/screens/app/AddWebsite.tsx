import { useId, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { List, Plus } from 'lucide-react'
import { AddressFields, addressErrors, cleanAddress } from '../../components/AddressFields'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import { Dropdown } from '../../components/Dropdown'
import { Field } from '../../components/Field'
import { HintText } from '../../components/Field'
import { useToast } from '../../components/Toasts'
import { plural, type WatchedAddress } from '../../data/model'
import { useStore } from '../../data/store'

const NEW = 'new-client'
const NONE = ''

/** Adds a client with their websites, or more addresses to a client. */
export function AddWebsite({ clientId, onClose }: { clientId?: string; onClose: () => void }) {
  const { allClients, allAddresses, addAddresses } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const formId = useId()
  const root = useRef<HTMLFormElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const [client, setClient] = useState(clientId ?? (allClients.length ? NONE : NEW))
  const [name, setName] = useState('')
  const [list, setList] = useState<WatchedAddress[]>([])
  const [main, setMain] = useState('')
  const [tried, setTried] = useState(false)

  const isNew = client === NEW
  const chosen = client !== NONE
  const existingMain = allAddresses.find((a) => a.clientId === client && a.kind === 'main')
  const taken = allAddresses.map((a) => a.value)
  const full: WatchedAddress[] = isNew ? [{ id: 'main', kind: 'main', value: main }, ...list] : list
  const errors = addressErrors(full, taken)
  const sameName = allClients.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())
  const nameError = !isNew
    ? null
    : !name.trim()
      ? 'Enter the client’s name.'
      : sameName
        ? 'You already have a client with this name. Choose it from the list.'
        : null
  const nothing = chosen && !full.length
  const clientError = chosen ? null : 'Choose a client, or add a new one.'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (clientError || nameError || nothing || Object.keys(errors).length) {
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[aria-invalid="true"], .add-list button')?.focus())
      return
    }
    addAddresses(isNew ? { name } : { id: client }, full)
    toast({
      status: 'success',
      title: `${plural(full.length, 'address', 'addresses')} added`,
      body: 'We’re checking for the first time.',
    })
    onClose()
    navigate('/websites')
  }

  return (
    <Dialog
      title="Add a website"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button submit form={formId}>
            Start watching
          </Button>
        </>
      }
    >
      <form id={formId} ref={root} className="stack" onSubmit={submit} noValidate>
        <div className="with-button">
          {isNew ? (
            <Field
              label="Name of the new client"
              autoComplete="off"
              inputRef={nameRef}
              value={name}
              error={tried ? nameError : null}
              onChange={(e) => setName(e.target.value)}
            />
          ) : (
            <Dropdown
              label="Client"
              placeholder="Choose a client"
              value={client}
              error={tried ? clientError : null}
              options={allClients.map((c) => ({
                value: c.id,
                label: c.name,
                detail: plural(allAddresses.filter((a) => a.clientId === c.id).length, 'address', 'addresses'),
              }))}
              onChange={setClient}
            />
          )}
          {isNew ? (
            allClients.length > 0 && (
              <Button variant="outline" size="lg" iconLeft={<List aria-hidden />} onClick={() => setClient(NONE)}>
                Choose from list
              </Button>
            )
          ) : (
            <Button
              variant="outline"
              size="lg"
              iconLeft={<Plus aria-hidden />}
              onClick={() => {
                setClient(NEW)
                requestAnimationFrame(() => nameRef.current?.focus())
              }}
            >
              New client
            </Button>
          )}
        </div>
        {isNew && (
          <Field
            label="Main website"
            prefix="https://"
            placeholder="client.com"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={main}
            error={tried ? errors.main : null}
            onChange={(e) => setMain(cleanAddress(e.target.value))}
          />
        )}
        {chosen && (
        <div className="stack">
          <p className="t-strong">{isNew ? 'Other addresses of this client' : 'What do you want to add?'}</p>
          {tried && nothing && <HintText type="error">Choose what to add.</HintText>}
          <AddressFields
            list={list}
            onChange={setList}
            errors={errors}
            showAll={tried}
            mainValue={isNew ? main : existingMain?.value}
          />
        </div>
        )}
      </form>
    </Dialog>
  )
}
