import { useCallback, useEffect, useState } from 'react'
import { supabase, ROLE_LABEL } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { hashIC, normIC, validIC } from '../lib/ic'
import { Empty, ErrorText } from '../components/ui.jsx'

// Senarai staf unit: PIC tambah/buang staf; Ketua Unit juga urus Admin Unit
export default function StaffDirectory({ unitId }) {
  const { profile } = useAuth()
  const isKetua = profile.role === 'ketua_unit'
  const [rows, setRows] = useState(null)
  const [form, setForm] = useState({ full_name: '', ic: '', role: 'staff' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data } = await supabase.from('staff_directory').select('*').eq('unit_id', unitId).order('role').order('full_name')
    setRows(data || [])
  }, [unitId])
  useEffect(() => { load() }, [load])

  async function add(e) {
    e.preventDefault()
    setError('')
    if (!validIC(form.ic)) return setError('No. IC mesti 12 digit.')
    setBusy(true)
    const { error } = await supabase.from('staff_directory').insert({
      full_name: form.full_name.trim().toUpperCase(),
      ic_hash: await hashIC(form.ic),
      ic_last4: normIC(form.ic).slice(-4),
      unit_id: unitId,
      role: isKetua ? form.role : 'staff',
      added_by: profile.id,
    })
    setBusy(false)
    if (error) return setError(error.message.includes('duplicate') ? 'No. IC ini sudah ada dalam senarai.' : error.message)
    setForm({ full_name: '', ic: '', role: 'staff' })
    setShow(false)
    load()
  }

  const canManage = (r) => r.user_id !== profile.id && (r.role === 'staff' || (r.role === 'pic' && isKetua))

  async function remove(r) {
    if (!window.confirm(`Buang ${r.full_name} dari senarai? Akaunnya tidak boleh digunakan lagi.`)) return
    const { error } = await supabase.from('staff_directory').delete().eq('id', r.id)
    if (error) setError(error.message)
    load()
  }
  async function reset(r) {
    if (!window.confirm(`Set semula akaun ${r.full_name}? Staf perlu aktifkan semula akaun dan tetapkan kata laluan baru.`)) return
    const { error } = await supabase.rpc('reset_staff_account', { p_id: r.id })
    if (error) setError(error.message)
    load()
  }
  async function switchRole(r) {
    const role = r.role === 'pic' ? 'staff' : 'pic'
    const { error } = await supabase.from('staff_directory').update({ role }).eq('id', r.id)
    if (error) setError(error.message)
    load()
  }

  const admins = rows ? rows.filter((r) => r.role === 'pic').length : 0

  return (
    <>
      <div className="section-head">
        <h2>Senarai staf unit</h2>
        <button className="btn primary" onClick={() => setShow(!show)}>{show ? 'Tutup' : '+ Tambah staf'}</button>
      </div>
      <p className="muted">Hanya staf dalam senarai ini boleh mengaktifkan akaun dan log masuk menggunakan no. IC. No. IC disimpan dalam bentuk tersulit; hanya 4 digit akhir dipaparkan.</p>
      {show && (
        <form className="card form" onSubmit={add}>
          <label>Nama penuh (seperti dalam kad pengenalan)<input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
          <div className="row">
            <label>No. IC<input required inputMode="numeric" placeholder="900101075123" value={form.ic} onChange={(e) => setForm({ ...form, ic: e.target.value })} /></label>
            {isKetua && (
              <label>Peranan
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="staff">Staf</option>
                  <option value="pic">Admin Unit</option>
                </select>
              </label>
            )}
          </div>
          <ErrorText error={error} />
          <button className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Tambah ke senarai'}</button>
        </form>
      )}
      {!show && <ErrorText error={error} />}
      {rows === null ? <p className="muted center">Memuatkan…</p> : rows.length === 0 ? <Empty>Belum ada staf dalam senarai.</Empty> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>No. IC</th><th>Peranan</th><th>Akaun</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.full_name}</td>
                  <td>••••••••{r.ic_last4}</td>
                  <td>{ROLE_LABEL[r.role]}</td>
                  <td>{r.user_id ? <span className="badge lulus">Aktif</span> : <span className="badge menunggu">Belum aktif</span>}</td>
                  <td>
                    {canManage(r) && (
                      <div className="actions" style={{ margin: 0 }}>
                        {isKetua && (r.role === 'pic' || admins < 1) && (
                          <button className="btn ghost" onClick={() => switchRole(r)}>{r.role === 'pic' ? 'Jadikan staf' : 'Jadikan Admin Unit'}</button>
                        )}
                        {r.user_id && <button className="btn ghost" onClick={() => reset(r)}>Set semula</button>}
                        <button className="btn ghost danger" onClick={() => remove(r)}>Buang</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
