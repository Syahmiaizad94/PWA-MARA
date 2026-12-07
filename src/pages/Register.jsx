import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ErrorText } from '../components/ui.jsx'
import AuthShell from './AuthShell.jsx'
import GoogleButton from '../components/GoogleButton.jsx'

export default function Register() {
  const [params] = useSearchParams()
  const [units, setUnits] = useState([])
  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', unit_id: '', password: '',
    role: params.get('jenis') === 'usahawan' ? 'usahawan' : 'staff',
  })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.from('units').select('id, name').order('name').then(({ data }) => setUnits(data || []))
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!/^[0-9+\-\s]{9,15}$/.test(form.phone)) return setError('Nombor telefon tidak sah.')
    if (form.role === 'staff' && !form.unit_id) return setError('Sila pilih unit.')
    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: form.full_name, phone: form.phone, unit_id: form.role === 'staff' ? form.unit_id : '', role: form.role },
      },
    })
    setBusy(false)
    if (error) return setError(error.message.includes('registered') ? 'Emel ini sudah didaftarkan.' : error.message)
    if (!data.session) setDone(true)
  }

  if (done) {
    return (
      <AuthShell title="Pendaftaran berjaya">
        <p>Kami telah menghantar pautan pengesahan ke <strong>{form.email}</strong>. Sila sahkan emel anda, kemudian log masuk.</p>
        {form.role === 'staff' && <p className="note">Selepas itu, Ketua Unit anda perlu mengesahkan akaun staff ini sebelum anda boleh menghantar pencapaian.</p>}
        <Link className="btn primary block" to="/log-masuk">Ke halaman log masuk</Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Daftar akaun baru">
      <form onSubmit={submit} className="form">
        <div className="segmented">
          <button type="button" className={form.role === 'staff' ? 'active' : ''} onClick={() => setForm({ ...form, role: 'staff' })}>Staff</button>
          <button type="button" className={form.role === 'usahawan' ? 'active' : ''} onClick={() => setForm({ ...form, role: 'usahawan' })}>Usahawan</button>
        </div>
        {form.role === 'usahawan' && (
          <>
            <GoogleButton label="Daftar dengan Google" />
            <div className="divider"><span>atau daftar dengan emel</span></div>
          </>
        )}
        <label>
          Nama penuh
          <input required value={form.full_name} onChange={set('full_name')} autoComplete="name" />
        </label>
        <label>
          Emel
          <input type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
        </label>
        <label>
          No. telefon
          <input type="tel" required value={form.phone} onChange={set('phone')} placeholder="012-3456789" autoComplete="tel" />
        </label>
        {form.role === 'staff' && (
          <label>
            Unit
            <select value={form.unit_id} onChange={set('unit_id')} required>
              <option value="">— Pilih unit —</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
            <span className="hint">Akaun staff akan disahkan oleh Ketua Unit yang dipilih sebelum boleh digunakan.</span>
          </label>
        )}
        <label>
          Kata laluan
          <input type="password" required minLength={8} value={form.password} onChange={set('password')} autoComplete="new-password" />
        </label>
        <ErrorText error={error} />
        <button className="btn primary" disabled={busy}>{busy ? 'Mendaftar…' : 'Daftar'}</button>
      </form>
      <p className="muted center">
        Sudah ada akaun? <Link to="/log-masuk">Log masuk</Link> · <Link to="/">Muka depan</Link>
      </p>
    </AuthShell>
  )
}
