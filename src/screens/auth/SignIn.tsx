import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Choice'
import { Field, PasswordField } from '../../components/Field'
import { Alert } from '../../components/Feedback'
import { isEmail } from '../../data/model'
import { SAMPLE_PASSWORD, SAMPLE_USER } from '../../data/sample'
import { useStore } from '../../data/store'
import { usePage } from '../usePage'
import { AuthLayout } from './AuthLayout'
import { GoogleButton } from './GoogleButton'

export function SignIn() {
  const heading = usePage('Sign in')
  const { signIn, knows } = useStore()
  const [email, setEmail] = useState(SAMPLE_USER.email)
  const [password, setPassword] = useState(SAMPLE_PASSWORD)
  const [keep, setKeep] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: boolean }>({})
  const [loading, setLoading] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    const next = {
      email: isEmail(email) ? undefined : 'Enter your email, like name@example.com.',
      password: password ? undefined : 'Enter your password.',
    }
    setErrors(next)
    if (next.email) return emailRef.current?.focus()
    if (next.password) return passwordRef.current?.focus()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      // Demo rule: passwords aren't stored, so any with 8 or more characters works.
      if (password.length < 8 || !knows(email.trim())) {
        setErrors({ form: true })
        passwordRef.current?.focus()
      } else {
        signIn(email.trim())
      }
    }, 700)
  }

  return (
    <AuthLayout>
      <div className="auth__intro">
        <h1 className="t-h5" ref={heading} tabIndex={-1}>
          Sign in
        </h1>
        <p className="t-body c-caption">See how your clients’ websites are doing.</p>
      </div>
      <form className="auth__fields" onSubmit={submit} noValidate>
        {errors.form && (
          <Alert status="error" title="That email and password don’t match">
            Try again, or reset your password.
          </Alert>
        )}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          inputRef={emailRef}
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value)
            setErrors({})
          }}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          inputRef={passwordRef}
          value={password}
          error={errors.password}
          hint={
            email.trim().toLowerCase() === SAMPLE_USER.email
              ? `${SAMPLE_USER.name} is a sample person. Just press “Sign in”.`
              : 'In this demo, any 8 characters or more will work.'
          }
          onChange={(e) => {
            setPassword(e.target.value)
            setErrors({})
          }}
        />
        <div className="auth__row">
          <Checkbox checked={keep} onChange={setKeep}>
            Keep me signed in
          </Checkbox>
          <Link className="link" to="/reset-password">
            Forgot your password?
          </Link>
        </div>
        <Button submit size="lg" block loading={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <GoogleButton />
      <p className="auth__switch">
        New to Vigía?{' '}
        <Link className="link" to="/create-account">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
