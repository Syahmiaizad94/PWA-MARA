import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ErrorText } from '../components/ui.jsx'
import AuthShell from './AuthShell.jsx'

// Akaun demo untuk pembentangan (buang bila demo tamat)
const DEMO_PASS = 'Demo@1234'
const DEMO = [
  ['Pengarah', 'pengarah@demo.mara'],
  ['Ketua Unit Pembiayaan', 'ketua.pembiayaan@demo.mara'],
  ['Staf (Pembiayaan)', 'staff1@demo.mara'],
  ['Usahawan', 'usahawan1@demo.mara'],
  ['Staf menunggu pengesahan', 'staff.baru@demo.mara'],
  ['Ketua Unit PUSMA', 'ketua.pusma@demo.mara'],
]

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e, creds) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword(creds || { email, password })
    if (error) {
      setError(
        error.message.includes('Email not confirmed')
          ? 'Sila sahkan e-mel anda dahulu melalui pautan yang dihantar.'
          : 'E-mel atau kata laluan tidak sah.',
      )
    }
    setBusy(false)
  }

  return (
    <AuthShell title="Log masuk ke akaun anda">
      <form onSubmit={submit} className="form">
        <label>
          E-mel
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label>
          Kata laluan
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        <ErrorText error={error} />
        <button className="btn primary" disabled={busy}>{busy ? 'Sedang log masuk…' : 'Log masuk'}</button>
      </form>
      <div className="demo">
        <b>Akaun demo · kata laluan {DEMO_PASS}</b>
        <div className="demo-grid">
          {DEMO.map(([label, em]) => (
            <button key={em} type="button" disabled={busy}
              onClick={() => { setEmail(em); setPassword(DEMO_PASS); submit(null, { email: em, password: DEMO_PASS }) }}>
              <strong>{label}</strong><small>{em}</small>
            </button>
          ))}
        </div>
      </div>
      <p className="muted center">
        Belum ada akaun? <Link to="/daftar">Daftar di sini</Link> · <Link to="/">Muka depan</Link>
      </p>
    </AuthShell>
  )
}
