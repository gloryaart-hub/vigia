import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Field, PasswordField } from '../../components/Field'
import { isEmail } from '../../data/model'
import { useStore } from '../../data/store'
import { usePage } from '../usePage'
import { AuthLayout } from './AuthLayout'
import { GoogleButton } from './GoogleButton'

const MIN = 8

type Values = { name: string; email: string; password: string }
const ORDER = ['name', 'email', 'password'] as const

function check(v: Values): Partial<Values> {
  const e: Partial<Values> = {}
  if (!v.name.trim()) e.name = 'Enter your name, so your team knows who you are.'
  if (!isEmail(v.email)) e.email = 'Enter your email, like name@example.com.'
  if (v.password.length < MIN) e.password = `Use at least ${MIN} characters.`
  return e
}

export function CreateAccount() {
  const heading = usePage('Create your account')
  const { createAccount } = useStore()
  const [values, setValues] = useState<Values>({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Partial<Values>>({})
  const [loading, setLoading] = useState(false)
  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }

  const bind = (key: keyof Values) => ({
    value: values[key],
    error: errors[key],
    inputRef: refs[key],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [key]: e.target.value }))
      setErrors((x) => ({ ...x, [key]: undefined }))
    },
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    const found = check(values)
    setErrors(found)
    const first = ORDER.find((k) => found[k])
    if (first) return refs[first].current?.focus()
    setLoading(true)
    setTimeout(
      () =>
        createAccount({
          name: values.name.trim(),
          email: values.email.trim(),
        }),
      800,
    )
  }

  const longEnough = values.password.length >= MIN

  return (
    <AuthLayout>
      <div className="auth__intro">
        <h1 className="t-h5" ref={heading} tabIndex={-1}>
          Create your account
        </h1>
        <p className="t-body c-caption">Then add your first website, in about a minute.</p>
      </div>
      <form className="auth__fields" onSubmit={submit} noValidate>
        <Field label="Your name" autoComplete="name" {...bind('name')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint={longEnough ? 'Long enough' : `At least ${MIN} characters`}
          hintType={longEnough ? 'success' : 'default'}
          {...bind('password')}
        />
        <Button submit size="lg" block loading={loading}>
          {loading ? 'Creating your account…' : 'Create account'}
        </Button>
      </form>
      <GoogleButton />
      <p className="auth__switch">
        Already have an account?{' '}
        <Link className="link" to="/sign-in">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
