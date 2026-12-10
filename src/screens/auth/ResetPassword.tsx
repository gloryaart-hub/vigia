import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { Alert } from '../../components/Feedback'
import { isEmail } from '../../data/model'
import { usePage } from '../usePage'
import { AuthLayout } from './AuthLayout'

export function ResetPassword() {
  const heading = usePage('Reset your password')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (!isEmail(email)) {
      setError('Enter your email, like name@example.com.')
      return input.current?.focus()
    }
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSentTo(email.trim())
    }, 700)
  }

  return (
    <AuthLayout>
      <div className="auth__intro">
        <h1 className="t-h5" ref={heading} tabIndex={-1}>
          Reset your password
        </h1>
        <p className="t-body c-caption">We’ll email you a link to choose a new one.</p>
      </div>
      {sentTo ? (
        <Alert status="success" title="Check your inbox">
          If there’s an account for {sentTo}, the link is on its way. (In this demo, no email is sent.)
        </Alert>
      ) : (
        <form className="auth__fields" onSubmit={submit} noValidate>
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            inputRef={input}
            value={email}
            error={error}
            onChange={(e) => {
              setEmail(e.target.value)
              setError(null)
            }}
          />
          <Button submit size="lg" block loading={loading}>
            {loading ? 'Sending…' : 'Email me the link'}
          </Button>
        </form>
      )}
      <p>
        <Link className="link" to="/sign-in">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
