import Count from '../components/Count.jsx'
import { useCallback, useEffect, useState } from 'react'
import { supabase, fmtDate } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { CATEGORIES, downloadCertificate, openProof } from '../lib/data'
import { Empty, ErrorText, StatusBadge } from '../components/ui.jsx'

const EMPTY = { title: '', category: CATEGORIES[0], description: '', achieved_on: '' }

export default function StaffHome() {
  const { profile } = useAuth()
  const [items, setItems] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [file, setFile] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('achievements')
      .select('*, staff:profiles!achievements_staff_id_fkey(full_name), unit:units(name)')
      .eq('staff_id', profile.id)
      .order('created_at', { ascending: false })
    setItems(data || [])
  }, [profile.id])

  useEffect(() => { load() }, [load])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!profile.unit_id) return setError('Akaun anda belum mempunyai unit.')
    if (file && file.size > 10 * 1024 * 1024) return setError('Saiz fail maksimum 10MB.')
    setBusy(true)
    try {
      let proof_path = null
      if (file) {
        const ext = file.name.split('.').pop()
        proof_path = `${profile.id}/${crypto.randomUUID()}.${ext}`
        const { error: upErr } = await supabase.storage.from('bukti').upload(proof_path, file, { contentType: file.type })
        if (upErr) throw upErr
      }
      const { error: insErr } = await supabase.from('achievements').insert({
        ...form,
        description: form.description || null,
        staff_id: profile.id,
        unit_id: profile.unit_id,
        proof_path,
      })
      if (insErr) throw insErr
      setForm(EMPTY)
      setFile(null)
      setShowForm(false)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(a) {
    if (!window.confirm('Padam pencapaian ini?')) return
    await supabase.from('achievements').delete().eq('id', a.id)
    if (a.proof_path) await supabase.storage.from('bukti').remove([a.proof_path])
    load()
  }

  const approved = items.filter((i) => i.status === 'lulus').length

  return (
    <>
      <section className="stats">
        <div className="stat"><b><Count value={items.length} /></b><span>Dihantar</span></div>
        <div className="stat"><b><Count value={items.filter((i) => i.status === 'menunggu').length} /></b><span>Menunggu</span></div>
        <div className="stat"><b><Count value={approved} /></b><span>E-sijil</span></div>
      </section>

      <div className="section-head">
        <h2>Pencapaian saya</h2>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Tutup' : '+ Hantar pencapaian'}</button>
      </div>

      {showForm && (
        <form className="card form" onSubmit={submit}>
          <label>
            Tajuk pencapaian
            <input required value={form.title} onChange={set('title')} placeholder="cth. Johan Anugerah Inovasi Peringkat Negeri" />
          </label>
          <div className="row">
            <label>
              Kategori
              <select value={form.category} onChange={set('category')}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>
              Tarikh pencapaian
              <input type="date" required value={form.achieved_on} onChange={set('achieved_on')} />
            </label>
          </div>
          <label>
            Keterangan
            <textarea rows={3} value={form.description} onChange={set('description')} />
          </label>
          <label>
            Bukti pencapaian (PDF / gambar, maks 10MB)
            <input type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files[0] || null)} />
          </label>
          <ErrorText error={error} />
          <button className="btn primary" disabled={busy}>{busy ? 'Menghantar…' : 'Hantar untuk semakan'}</button>
        </form>
      )}

      {items.length === 0 ? (
        <Empty>Belum ada pencapaian dihantar.</Empty>
      ) : (
        <div className="list">
          {items.map((a) => (
            <article key={a.id} className="card item">
              <div className="item-head">
                <h3>{a.title}</h3>
                <StatusBadge status={a.status} />
              </div>
              <p className="muted">{a.category} · {fmtDate(a.achieved_on)}</p>
              {a.description && <p>{a.description}</p>}
              {a.review_note && <p className="note">Catatan ketua unit: {a.review_note}</p>}
              <div className="actions">
                {a.proof_path && <button className="btn ghost" onClick={() => openProof(a.proof_path)}>Lihat bukti</button>}
                {a.status === 'lulus' && (
                  <button className="btn success" onClick={() => downloadCertificate(a)}>Muat turun e-sijil</button>
                )}
                {a.status === 'menunggu' && <button className="btn ghost danger" onClick={() => remove(a)}>Padam</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
