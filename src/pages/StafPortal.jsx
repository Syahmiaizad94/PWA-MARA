import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PublicShell from '../components/PublicShell.jsx'
import Stars from '../components/Stars.jsx'
import Count from '../components/Count.jsx'
import { Empty } from '../components/ui.jsx'

// Halaman Staf: pencapaian unit yang telah diluluskan
export default function StafPortal() {
  const [rows, setRows] = useState(null)
  const [units, setUnits] = useState([])
  const [unit, setUnit] = useState('semua')

  useEffect(() => {
    supabase.rpc('public_unit_achievements').then(({ data }) => setRows(data || []))
    supabase.from('units').select('id, name').order('name').then(({ data }) => setUnits(data || []))
  }, [])

  const summary = useMemo(() => {
    if (!rows) return []
    return units.map((u) => {
      const list = rows.filter((r) => r.unit_id === u.id)
      const rated = list.filter((r) => r.rating)
      const avg = rated.length ? rated.reduce((s, r) => s + r.rating, 0) / rated.length : 0
      return { ...u, count: list.length, avg }
    }).sort((a, b) => b.avg - a.avg || b.count - a.count)
  }, [rows, units])

  const shown = rows ? rows.filter((r) => unit === 'semua' || r.unit_id === unit) : []

  return (
    <PublicShell back action={<Link className="btn ghost" to="/log-masuk">Log masuk staf</Link>}>
      <section className="hero">
        <div className="container">
          <span className="eyebrow fade">Staf MARA</span>
          <h1 className="fade">Pencapaian unit</h1>
          <p className="fade">Pencapaian staf yang telah diluluskan oleh Ketua Unit, berserta penilaian Pengarah.</p>
          <div className="hero-actions fade">
            <Link className="btn light" to="/log-masuk">Log masuk staf</Link>
            <Link className="btn outline" to="/daftar?jenis=staff">Daftar staf baru</Link>
          </div>
        </div>
      </section>

      <main className="container">
        <div className="section-head"><h2>Kedudukan unit</h2></div>
        {rows === null ? <p className="muted center">Memuatkan…</p> : (
          <div className="unit-rank">
            {summary.map((u, i) => (
              <button key={u.id} className={`unit-row ${unit === u.id ? 'active' : ''}`} onClick={() => setUnit(unit === u.id ? 'semua' : u.id)}>
                <span className="rank-no">{i + 1}</span>
                <span className="unit-name">{u.name}<small>{u.count} pencapaian</small></span>
                <span className="unit-score">{u.avg ? <><Stars value={u.avg} size="sm" /><b>{u.avg.toFixed(1)}</b></> : <small className="muted">Belum dinilai</small>}</span>
              </button>
            ))}
          </div>
        )}

        <div className="section-head" style={{ marginTop: '1.5rem' }}>
          <h2>Pencapaian terkini</h2>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ maxWidth: 220 }}>
            <option value="semua">Semua unit</option>
            {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
        {rows === null ? null : shown.length === 0 ? (
          <Empty>Tiada pencapaian untuk unit ini lagi.</Empty>
        ) : (
          <div className="list">
            {shown.map((a) => (
              <div key={a.id} className="card ach-card">
                <div className="ach-top">
                  <span className="tag">{a.category}</span>
                  {a.rating ? <Stars value={a.rating} size="sm" /> : null}
                </div>
                <h3>{a.title}</h3>
                <p className="muted">{a.staff_name} · {a.unit_name}{a.achieved_on ? ` · ${new Date(a.achieved_on).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</p>
              </div>
            ))}
          </div>
        )}
        <p className="muted center footer-note">Jumlah <Count value={rows ? rows.length : 0} /> pencapaian diluluskan.</p>
      </main>
    </PublicShell>
  )
}
