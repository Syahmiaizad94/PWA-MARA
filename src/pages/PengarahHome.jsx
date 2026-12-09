import Count from '../components/Count.jsx'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase, fmtDate } from '../lib/supabase'
import { openProof } from '../lib/data'
import { Empty, ErrorText, Tabs } from '../components/ui.jsx'
import Stars from '../components/Stars.jsx'

export default function PengarahHome() {
  const [tab, setTab] = useState('ranking')
  const [units, setUnits] = useState([])
  const [items, setItems] = useState([])
  const [ratings, setRatings] = useState([])
  const [ketua, setKetua] = useState([])

  const load = useCallback(async () => {
    const [u, a, r, k] = await Promise.all([
      supabase.from('units').select('id, name').order('name'),
      supabase
        .from('achievements')
        .select('*, staff:profiles!achievements_staff_id_fkey(full_name), unit:units(name)')
        .eq('status', 'lulus')
        .order('reviewed_at', { ascending: false }),
      supabase.from('achievement_ratings').select('*'),
      supabase.from('profiles').select('full_name, unit_id').eq('role', 'ketua_unit'),
    ])
    setUnits(u.data || [])
    setItems(a.data || [])
    setRatings(r.data || [])
    setKetua(k.data || [])
  }, [])

  useEffect(() => { load() }, [load])

  const ratingOf = useMemo(() => new Map(ratings.map((r) => [r.achievement_id, r])), [ratings])

  const ranking = useMemo(() => {
    const rows = units.map((u) => {
      const ach = items.filter((a) => a.unit_id === u.id)
      const rs = ratings.filter((r) => r.unit_id === u.id)
      const avg = rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : 0
      return {
        ...u,
        approved: ach.length,
        rated: rs.length,
        avg,
        ketua: ketua.find((k) => k.unit_id === u.id)?.full_name,
      }
    })
    return rows.sort((a, b) => b.avg - a.avg || b.approved - a.approved)
  }, [units, items, ratings, ketua])

  const unrated = items.filter((a) => !ratingOf.has(a.id))
  const overall = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : 0

  return (
    <>
      <section className="stats">
        <div className="stat"><b><Count value={items.length} /></b><span>Pencapaian diluluskan</span></div>
        <div className="stat"><b><Count value={unrated.length} /></b><span>Belum dinilai</span></div>
        <div className="stat"><b><Count value={overall ? overall.toFixed(1) : '-'} /></b><span>Purata rating negeri</span></div>
      </section>
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'ranking', label: 'Prestasi unit' },
          { id: 'nilai', label: 'Untuk dinilai', count: unrated.length },
          { id: 'sejarah', label: 'Sudah dinilai' },
        ]}
      />
      {tab === 'ranking' && <Ranking rows={ranking} />}
      {tab === 'nilai' && <RateList items={unrated} ratingOf={ratingOf} reload={load} empty="Semua pencapaian yang diluluskan sudah dinilai." />}
      {tab === 'sejarah' && <RateList items={items.filter((a) => ratingOf.has(a.id))} ratingOf={ratingOf} reload={load} empty="Belum ada penilaian." />}
    </>
  )
}

function Ranking({ rows }) {
  if (rows.length === 0) return <Empty>Tiada unit.</Empty>
  const medal = ['🥇', '🥈', '🥉']
  return (
    <div className="list">
      <p className="muted">Kedudukan unit berdasarkan purata rating pengarah ke atas pencapaian yang diluluskan ketua unit. Jika sama, unit dengan lebih banyak pencapaian di atas.</p>
      {rows.map((r, i) => (
        <article key={r.id} className={`card item rank-card ${i === 0 && r.rated ? 'top' : ''}`}>
          <div className="rank-no">{r.rated ? medal[i] || `#${i + 1}` : '–'}</div>
          <div className="course-body">
            <div className="item-head">
              <h3>{r.name}</h3>
              <span className="rank-score">{r.rated ? r.avg.toFixed(1) : '-'}<small>/5</small></span>
            </div>
            <Stars value={r.avg} />
            <p className="muted">
              {r.approved} pencapaian diluluskan · {r.rated} dinilai{r.ketua ? ` · Ketua: ${r.ketua}` : ''}
            </p>
            <div className="bar"><span style={{ width: `${(r.avg / 5) * 100}%` }} /></div>
          </div>
        </article>
      ))}
    </div>
  )
}

function RateList({ items, ratingOf, reload, empty }) {
  const [unitFilter, setUnitFilter] = useState('')
  const units = [...new Map(items.map((a) => [a.unit_id, a.unit?.name])).entries()]
  const shown = items.filter((a) => !unitFilter || a.unit_id === unitFilter)
  if (items.length === 0) return <Empty>{empty}</Empty>
  return (
    <>
      {units.length > 1 && (
        <select className="filter" value={unitFilter} onChange={(e) => setUnitFilter(e.target.value)}>
          <option value="">Semua unit</option>
          {units.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      )}
      <div className="list">
        {shown.map((a) => <RateCard key={a.id} a={a} existing={ratingOf.get(a.id)} reload={reload} />)}
      </div>
    </>
  )
}

function RateCard({ a, existing, reload }) {
  const [rating, setRating] = useState(existing?.rating || 0)
  const [comment, setComment] = useState(existing?.comment || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function save() {
    if (!rating) return setError('Sila pilih bilangan bintang.')
    setBusy(true)
    setError('')
    const { error } = await supabase.rpc('rate_achievement', { p_id: a.id, p_rating: rating, p_comment: comment || null })
    setBusy(false)
    if (error) return setError(error.message)
    setSaved(true)
    reload()
  }

  return (
    <article className="card item">
      <div className="item-head">
        <h3>{a.title}</h3>
        <span className="badge unit">{a.unit?.name}</span>
      </div>
      <p className="muted">{a.staff?.full_name} · {a.category} · {fmtDate(a.achieved_on)}</p>
      {a.description && <p>{a.description}</p>}
      <p className="muted">Diluluskan ketua unit pada {fmtDate(a.reviewed_at)} · {a.cert_no}</p>
      <div className="rate-box">
        <Stars value={rating} onChange={(n) => { setRating(n); setSaved(false) }} size="lg" />
        <input placeholder="Ulasan pengarah (pilihan)" value={comment} onChange={(e) => { setComment(e.target.value); setSaved(false) }} />
      </div>
      <ErrorText error={error} />
      <div className="actions">
        {a.proof_path && <button className="btn ghost" onClick={() => openProof(a.proof_path)}>Lihat bukti</button>}
        <button className="btn primary" disabled={busy} onClick={save}>
          {busy ? 'Menyimpan…' : existing ? 'Kemas kini rating' : 'Simpan rating'}
        </button>
        {saved && <span className="muted">✓ Disimpan</span>}
      </div>
    </article>
  )
}
