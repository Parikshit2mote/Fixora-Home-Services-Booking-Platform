import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Field, ImageField, formValues } from '../components/Common'
import { id, readImage } from '../utils/helpers'
import { notify } from '../services/marketplace'

// This check only simulates sign-in on a local demo. Use made-up details.
async function demoHash(value) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest)).join('-')
}

export function Login() {
  const { db, login, reset } = useApp()
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault()
    const { email, password } = formValues(event.currentTarget)
    const account = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    )
    if (
      !account ||
      (account.pass
        ? account.pass !== (await demoHash(account.id + password))
        : password !== 'fixora123')
    ) {
      setError('Check your email and password.')
      return
    }
    if (account.disabled) {
      setError('This account is suspended.')
      return
    }
    login(account.id)
  }
  return (
    <div className="row g-4 justify-content-center">
      <div className="col-md-5">
        <form onSubmit={submit} className="panel">
          <h2>Login</h2>
          <p>Use demo details only.</p>
          <Field name="email" type="email" label="Email" />
          <Field name="password" type="password" label="Password" />
          {error && (
            <p role="alert" className="text-danger">
              {error}
            </p>
          )}
          <button className="btn btn-success w-100">Login</button>
          <div className="actions mt-3 justify-content-between">
            <Link to="/register">Create account</Link>
            <Link to="/reset">Forgot password?</Link>
          </div>
        </form>
      </div>
      <div className="col-md-5">
        <div className="panel">
          <h2>Try a demo account</h2>
          <p>Switch roles here to follow the same booking.</p>
          {db.users
            .filter((u) => ['c1', 'p1', 'a1'].includes(u.id))
            .map((u) => (
              <button
                key={u.id}
                className="demo-account"
                disabled={u.disabled}
                onClick={() => login(u.id)}
              >
                <strong>
                  {u.role === 'Provider' ? 'Service provider' : u.role}
                </strong>{' '}
                · {u.name}
                <br />
                <small>{u.email}</small>
              </button>
            ))}
          <p className="small mt-3">
            Initial password for sample accounts is <b>fixora123</b>.
          </p>
          <button className="btn btn-outline-secondary btn-sm" onClick={reset}>
            Reset demo data
          </button>
        </div>
      </div>
    </div>
  )
}

export function AccountFields({ user }) {
  return (
    <>
      <Field name="name" label="Full name" value={user?.name} />
      <Field name="email" label="Email" type="email" value={user?.email} />
      <Field
        name="phone"
        label="Mobile number"
        type="tel"
        pattern="[0-9]{10}"
        title="Enter 10 digits"
        value={user?.phone}
      />
    </>
  )
}
export function ProfessionalFields({ profile }) {
  return (
    <>
      <Field label="Business name" name="business" value={profile?.business} />
      <Field
        label="Experience in years"
        name="years"
        type="number"
        min="0"
        max="70"
        value={profile?.years}
      />
      <Field label="City" name="city" value={profile?.city} />
      <Field
        label="PIN code"
        name="pin"
        pattern="[1-9][0-9]{5}"
        title="6 digit PIN"
        value={profile?.pin}
      />
      <Field
        label="About your work"
        name="bio"
        value={profile?.bio}
        required={false}
      />
      <ImageField
        label={
          profile ? 'Replace verification document' : 'Verification document'
        }
        required={!profile}
      />
    </>
  )
}
export function Register() {
  const { login, update, setMessage } = useApp()
  const [role, setRole] = useState('Customer')
  async function submit(e) {
    e.preventDefault()
    const { name, email, phone, password, photo, ...details } = formValues(
      e.currentTarget,
    )
    if (!name || !email) return setMessage('Enter a name and email.')
    const userId = id()
    try {
      const document = await readImage(photo)
      const pass = await demoHash(userId + password)
      const saved = update((data) => {
        if (
          data.users.some(
            (u) =>
              u.email.toLowerCase() === email.toLowerCase() ||
              u.phone === phone,
          )
        )
          throw Error('Email or phone already registered.')
        data.users.push({ id: userId, name, email, phone, role, pass })
        if (role === 'Provider') {
          if (!details.business || !details.city || !document)
            throw Error(
              'Complete the business details and select a sample document.',
            )
          data.profiles.push({
            ...details,
            userId,
            document,
            status: 'Pending',
          })
          notify(data, 'a1', name + ' applied for provider verification.')
        }
        notify(data, userId, 'Welcome to Fixora')
      }, 'Account created')
      if (saved) login(userId)
    } catch (error) {
      setMessage(error.message)
    }
  }
  return (
    <form className="panel narrow" onSubmit={submit}>
      <h2>Register</h2>
      <p>Use fictional data and a test password only.</p>
      <label>
        Account type
        <select
          className="form-select"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option>Customer</option>
          <option value="Provider">Service provider</option>
        </select>
      </label>
      <AccountFields />
      {role === 'Provider' && <ProfessionalFields />}
      <Field
        name="password"
        label="Password (6 or more characters)"
        type="password"
        minLength={6}
      />
      <button className="btn btn-success">Register</button>{' '}
      <Link to="/login">Back to login</Link>
    </form>
  )
}
export function Reset() {
  const { db, update, setMessage, logout } = useApp()
  const [account, setAccount] = useState(null)
  const [code, setCode] = useState('')
  async function submit(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    if (!account) {
      const u = db.users.find(
        (x) => x.email.toLowerCase() === v.email.toLowerCase(),
      )
      if (!u) return setMessage('No demo account found.')
      setCode(String(Math.floor(100000 + Math.random() * 900000)))
      setAccount(u)
      return
    }
    if (code !== v.code) return setMessage('Wrong demo code')
    const pass = await demoHash(account.id + v.password)
    if (
      update((data) => {
        data.users.find((x) => x.id === account.id).pass = pass
      }, 'Password updated')
    )
      logout()
  }
  return (
    <form className="panel narrow" onSubmit={submit}>
      <h2>Reset password</h2>
      <p>Local simulation only. No email is sent.</p>
      {account ? (
        <>
          <p>
            Demo verification code <b>{code}</b>
          </p>
          <Field label="Enter code" name="code" />
          <Field
            name="password"
            type="password"
            minLength={6}
            label="New demo password"
          />
        </>
      ) : (
        <Field name="email" label="Email" type="email" />
      )}
      <button className="btn btn-success">
        {account ? 'Reset password' : 'Get demo code'}
      </button>{' '}
      <Link to="/login">Back</Link>
    </form>
  )
}
