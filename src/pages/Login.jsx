import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { hashIC, emailFromHash, validIC } from '../lib/ic'
import { ErrorText } from '../components/ui.jsx'
import AuthShell from './AuthShell.jsx'

// Akaun demo untuk pembentangan (buang bila demo tamat)
const DEMO_PASS = 'Demo@1234'
const DEMO = [
  ['Pengarah', 'pengarah@demo.mara'],
  ['Timbalan Pengarah', 'timbalan1@demo.mara'],
  ['Ketua Unit Pembiayaan', 'ketua.pembiayaan@demo.mara'],
  ['Admin Unit Pembiayaan', 'admin.pembiayaan@demo.mara'],
  ['Staf Pembiayaan', 'staff1@demo.mara'],
  ['Ketua Unit PUSMA', 'ketua.pusma@demo.mara'],
]

export default function Login() {
  const [mode, setMode] = useState('masuk')
  const [ic, setIc] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function signIn(creds) {
    const { error } = await supabase.auth.signInWithPassword(creds)
    if (error) setError('No. IC atau kata laluan tidak sah. Jika ini kali pertama, pilih "Aktifkan akaun".')
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!validIC(ic)) return setError('No. IC mesti 12 digit, contoh 900101075123.')
    setBusy(true)
    const h = await hashIC(ic)
    if (mode === 'masuk') {
      await signIn({ email: emailFromHash(h), password })
    } else {
      if (password !== password2) { setBusy(false); return setError('Kata laluan tidak sama.') }
      const { data, error } = await supabase.rpc('activate_staff', { p_ic_hash: h, p_name: name, p_password: password })
      if (error) setError(error.message)
      else await signIn({ email: data, password })
    }
    setBusy(false)
  }

  async function demo(em) {
    setBusy(true)
    setError('')
    await signIn({ email: em, password: DEMO_PASS })
    setBusy(false)
  }

  return (
    <AuthShell title="Log masuk staf MARA">
      <div className="segmented">
        <button type="button" className={mode === 'masuk' ? 'active' : ''} onClick={() => { setMode('masuk'); setError('') }}>Log masuk</button>
        <button type="button" className={mode === 'aktif' ? 'active' : ''} onClick={() => { setMode('aktif'); setError('') }}>Aktifkan akaun</button>
      </div>
      <form onSubmit={submit} className="form">
        {mode === 'aktif' && (
          <>
            <p className="muted">Kali pertama? Masukkan nama penuh dan no. IC seperti yang didaftarkan oleh PIC unit anda, kemudian tetapkan kata laluan.</p>
            <label>Nama penuh<input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          </>
        )}
        <label>No. IC<input required inputMode="numeric" placeholder="900101075123" value={ic} onChange={(e) => setIc(e.target.value)} autoComplete="username" /></label>
        <label>{mode === 'aktif' ? 'Kata laluan baru (sekurang-kurangnya 8 aksara)' : 'Kata laluan'}
          <input type="password" required minLength={mode === 'aktif' ? 8 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'aktif' ? 'new-password' : 'current-password'} />
        </label>
        {mode === 'aktif' && (
          <label>Ulang kata laluan<input type="password" required value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" /></label>
        )}
        <ErrorText error={error} />
        <button className="btn primary" disabled={busy}>{busy ? 'Sila tunggu…' : mode === 'aktif' ? 'Aktifkan & log masuk' : 'Log masuk'}</button>
      </form>
      {mode === 'masuk' && <p className="muted">Lupa kata laluan? Minta PIC unit anda set semula akaun.</p>}
      <div className="demo">
        <b>Akaun demo</b>
        <div className="demo-grid">
          {DEMO.map(([label, em]) => (
            <button key={em} type="button" disabled={busy} onClick={() => demo(em)}>
              <strong>{label}</strong>
            </button>
          ))}
        </div>
      </div>
      <p className="muted center">Usahawan? <Link to="/usahawan">Lihat kursus dan daftar di sini</Link> · <Link to="/">Muka depan</Link></p>
    </AuthShell>
  )
}
