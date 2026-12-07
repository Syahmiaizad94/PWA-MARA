import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ErrorText } from '../components/ui.jsx'
import AuthShell from './AuthShell.jsx'
import GoogleButton from '../components/GoogleButton.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(
        error.message.includes('Email not confirmed')
          ? 'Sila sahkan emel anda dahulu melalui pautan yang dihantar.'
          : 'Emel atau kata laluan tidak sah.',
      )
    }
    setBusy(false)
  }

  return (
    <AuthShell title="Log masuk ke akaun anda">
      <form onSubmit={submit} className="form">
        <label>
          Emel
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label>
          Kata laluan
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        <ErrorText error={error} />
        <button className="btn primary" disabled={busy}>{busy ? 'Sedang log masuk…' : 'Log masuk'}</button>
      </form>
      <div className="divider"><span>atau usahawan</span></div>
      <GoogleButton label="Log masuk dengan Google" />
      <p className="muted center">
        Belum ada akaun? <Link to="/daftar">Daftar di sini</Link> · <Link to="/">Muka depan</Link>
      </p>
    </AuthShell>
  )
}
