import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { ErrorText } from '../components/ui.jsx'

export default function CompleteProfile() {
  const { profile, reload } = useAuth()
  const [units, setUnits] = useState([])
  const [form, setForm] = useState({ full_name: profile.full_name || '', phone: '', unit_id: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.from('units').select('id, name').order('name').then(({ data }) => setUnits(data || []))
  }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!/^[0-9+\-\s]{9,15}$/.test(form.phone)) return setError('Nombor telefon tidak sah.')
    setBusy(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: form.full_name, phone: form.phone, unit_id: form.unit_id || null })
      .eq('id', profile.id)
    setBusy(false)
    if (error) return setError(error.message)
    reload()
  }

  return (
    <section className="card form-card">
      <h2>Lengkapkan profil anda</h2>
      <p className="muted">Anda log masuk dengan Google sebagai <b>usahawan</b> ({profile.email}). Sila lengkapkan maklumat di bawah sekali sahaja.</p>
      <form className="form" onSubmit={submit}>
        <label>Nama penuh<input required value={form.full_name} onChange={set('full_name')} /></label>
        <label>No. telefon<input type="tel" required value={form.phone} onChange={set('phone')} placeholder="012-3456789" /></label>
        <label>
          Unit <span className="muted">(pilihan)</span>
          <select value={form.unit_id} onChange={set('unit_id')}>
            <option value="">— Pilih unit —</option>
            {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
        <ErrorText error={error} />
        <button className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan & teruskan'}</button>
      </form>
    </section>
  )
}
