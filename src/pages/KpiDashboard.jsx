import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase, fmtDate, isPIC } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { Empty, ErrorText } from '../components/ui.jsx'

const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']
const fmtNum = (n) => Number(n || 0).toLocaleString('ms-MY', { maximumFractionDigits: 2 })
const pct = (v, t) => (t > 0 ? Math.round((v / t) * 100) : 0)

// Sasaran setakat bulan semasa (untuk tanda "di belakang sasaran")
function expectedPct(year) {
  const now = new Date()
  if (year < now.getFullYear()) return 100
  if (year > now.getFullYear()) return 0
  // bulan semasa belum selesai: kira bulan yang sudah lengkap sahaja
  return Math.round((now.getMonth() / 12) * 100)
}

export default function KpiDashboard() {
  const { profile } = useAuth()
  const thisYear = new Date().getFullYear()
  const [year, setYear] = useState(thisYear)
  const [units, setUnits] = useState([])
  const [kpis, setKpis] = useState(null)
  const [entries, setEntries] = useState([])
  const [unitId, setUnitId] = useState(null)

  const load = useCallback(async () => {
    const [u, k] = await Promise.all([
      supabase.from('units').select('id, name').order('name'),
      supabase.from('kpis').select('*').eq('year', year).order('sort').order('created_at'),
    ])
    const list = k.data || []
    const e = list.length
      ? await supabase.from('kpi_entries').select('*').in('kpi_id', list.map((x) => x.id)).order('entry_date', { ascending: false })
      : { data: [] }
    setUnits(u.data || [])
    setKpis(list)
    setEntries(e.data || [])
  }, [year])

  useEffect(() => { load() }, [load])

  const byKpi = useMemo(() => {
    const m = new Map()
    for (const e of entries) {
      if (!m.has(e.kpi_id)) m.set(e.kpi_id, [])
      m.get(e.kpi_id).push(e)
    }
    return m
  }, [entries])

  const kpiStats = (k) => {
    const list = byKpi.get(k.id) || []
    const total = list.reduce((s, e) => s + Number(e.value), 0)
    return { total, p: pct(total, Number(k.target)), last: list[0] }
  }

  const unitSummary = useMemo(() => {
    if (!kpis) return []
    return units.map((u) => {
      const list = kpis.filter((k) => k.unit_id === u.id)
      const ps = list.map((k) => Math.min(kpiStats(k).p, 100))
      const avg = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length) : 0
      const last = list.map((k) => kpiStats(k).last?.updated_at).filter(Boolean).sort().pop()
      return { ...u, count: list.length, avg, last }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units, kpis, byKpi])

  const overall = unitSummary.filter((u) => u.count).length
    ? Math.round(unitSummary.filter((u) => u.count).reduce((s, u) => s + u.avg, 0) / unitSummary.filter((u) => u.count).length)
    : 0
  const expect = expectedPct(year)

  if (kpis === null) return <p className="muted center">Memuatkan dashboard…</p>

  const unit = units.find((u) => u.id === unitId)
  const canEdit = unit && isPIC(profile.role) && profile.unit_id === unit.id

  return (
    <>
      <div className="section-head">
        <h2>{unit ? unit.name : 'Prestasi KPI unit'}</h2>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} style={{ maxWidth: 120 }}>
          {[thisYear + 1, thisYear, thisYear - 1].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {!unit ? (
        <>
          <section className="kpi-hero card">
            <div>
              <span className="muted">Pencapaian keseluruhan {year}</span>
              <b className="kpi-big">{overall}%</b>
              <span className="muted">Sasaran setakat bulan lepas: {expect}%</span>
            </div>
            <Ring value={overall} />
          </section>
          <div className="unit-grid">
            {unitSummary.map((u) => (
              <button key={u.id} className={`card unit-tile ${profile.unit_id === u.id ? 'mine' : ''}`} onClick={() => setUnitId(u.id)}>
                <div className="unit-tile-head">
                  <strong>{u.name}</strong>
                  {profile.unit_id === u.id && <span className="badge lulus">Unit anda</span>}
                </div>
                <div className="progress"><span style={{ width: `${Math.min(u.avg, 100)}%` }} className={u.count && u.avg < expect ? 'behind' : ''} /></div>
                <div className="unit-tile-foot">
                  <b>{u.count ? `${u.avg}%` : '–'}</b>
                  <span className="muted">{u.count} KPI{u.last ? ` · dikemas kini ${fmtDate(u.last)}` : ''}</span>
                </div>
              </button>
            ))}
          </div>
          <p className="muted legend"><span className="dot" /> Biru: menepati sasaran semasa <span className="dot red" /> Merah: di belakang sasaran semasa</p>
        </>
      ) : (
        <UnitDetail
          unit={unit} year={year} kpis={kpis.filter((k) => k.unit_id === unit.id)} byKpi={byKpi}
          kpiStats={kpiStats} expect={expect} canEdit={canEdit} reload={load} onBack={() => setUnitId(null)}
        />
      )}
    </>
  )
}

function Ring({ value }) {
  const r = 34, c = 2 * Math.PI * r
  return (
    <svg width="90" height="90" viewBox="0 0 90 90" className="ring">
      <circle cx="45" cy="45" r={r} fill="none" stroke="#e3e8f0" strokeWidth="10" />
      <circle cx="45" cy="45" r={r} fill="none" stroke="var(--blue)" strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(value, 100) / 100)} transform="rotate(-90 45 45)" />
    </svg>
  )
}

const EMPTY_KPI = { title: '', measure: 'bil', target: '', frequency: 'bulanan' }

function UnitDetail({ unit, year, kpis, byKpi, kpiStats, expect, canEdit, reload, onBack }) {
  const { profile } = useAuth()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(null)

  async function saveKpi(e) {
    e.preventDefault()
    setError('')
    const row = { ...form, target: Number(form.target), unit_id: unit.id, year }
    const { error } = form.id
      ? await supabase.from('kpis').update({ title: row.title, measure: row.measure, target: row.target, frequency: row.frequency }).eq('id', form.id)
      : await supabase.from('kpis').insert({ ...row, created_by: profile.id, sort: kpis.length })
    if (error) return setError(error.message)
    setForm(null)
    reload()
  }

  async function removeKpi(k) {
    if (!window.confirm(`Padam KPI "${k.title}" berserta semua data pencapaiannya?`)) return
    await supabase.from('kpis').delete().eq('id', k.id)
    reload()
  }

  return (
    <>
      <div className="actions" style={{ justifyContent: 'space-between' }}>
        <button className="btn ghost" onClick={onBack}>← Semua unit</button>
        {canEdit && !form && <button className="btn primary" onClick={() => setForm(EMPTY_KPI)}>+ KPI baru</button>}
      </div>

      {form && (
        <form className="card form" onSubmit={saveKpi}>
          <h3>{form.id ? 'Ubah KPI' : 'KPI baru'}</h3>
          <label>Nama KPI<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Contoh: Jumlah pembiayaan diluluskan" /></label>
          <div className="row">
            <label>Sasaran {year}<input type="number" step="any" min="0.01" required value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} /></label>
            <label>Unit ukuran<input required value={form.measure} onChange={(e) => setForm({ ...form, measure: e.target.value })} placeholder="RM, bil, %" /></label>
            <label>Kekerapan kemas kini
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="bulanan">Bulanan</option><option value="harian">Harian</option>
              </select>
            </label>
          </div>
          <ErrorText error={error} />
          <div className="actions">
            <button className="btn primary">Simpan</button>
            <button type="button" className="btn ghost" onClick={() => setForm(null)}>Batal</button>
          </div>
        </form>
      )}

      {kpis.length === 0 ? (
        <Empty>Belum ada KPI untuk {unit.name} bagi tahun {year}.{canEdit ? ' Tekan "+ KPI baru" untuk mula.' : ''}</Empty>
      ) : (
        <div className="list">
          {kpis.map((k) => {
            const st = kpiStats(k)
            const list = byKpi.get(k.id) || []
            const monthly = BULAN.map((_, i) => list.filter((e) => new Date(e.entry_date).getMonth() === i).reduce((s, e) => s + Number(e.value), 0))
            return (
              <article key={k.id} className="card kpi-card">
                <div className="item-head">
                  <h3>{k.title}</h3>
                  <b className={`kpi-pct ${st.p < expect ? 'behind' : ''}`}>{st.p}%</b>
                </div>
                <div className="progress"><span style={{ width: `${Math.min(st.p, 100)}%` }} className={st.p < expect ? 'behind' : ''} /></div>
                <p className="muted">
                  Pencapaian {fmtNum(st.total)} / sasaran {fmtNum(k.target)} {k.measure} · kemas kini {k.frequency}
                  {st.last ? ` · terakhir ${fmtDate(st.last.entry_date)}` : ' · belum dikemas kini'}
                </p>
                <div className="months">
                  {monthly.map((v, i) => (
                    <div key={i} className="m">
                      <div className="mbar"><span style={{ height: `${Math.min(100, k.target ? (v / (k.target / 12)) * 50 : 0)}%` }} /></div>
                      <small>{BULAN[i]}</small>
                    </div>
                  ))}
                </div>
                <div className="actions">
                  {canEdit && <button className="btn primary" onClick={() => setOpen(open === k.id ? null : k.id)}>{open === k.id ? 'Tutup' : 'Kemas kini pencapaian'}</button>}
                  <button className="btn ghost" onClick={() => setOpen(open === `h${k.id}` ? null : `h${k.id}`)}>Rekod ({list.length})</button>
                  {canEdit && <button className="btn ghost" onClick={() => setForm(k)}>Ubah</button>}
                  {canEdit && <button className="btn ghost danger" onClick={() => removeKpi(k)}>Padam</button>}
                </div>
                {open === k.id && <EntryForm kpi={k} year={year} reload={reload} done={() => setOpen(`h${k.id}`)} />}
                {open === `h${k.id}` && <EntryList list={list} kpi={k} canEdit={canEdit} reload={reload} />}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

function EntryForm({ kpi, year, reload, done }) {
  const { profile } = useAuth()
  const today = new Date().toISOString().slice(0, 10)
  const defDate = String(year) === today.slice(0, 4) ? today : `${year}-01-01`
  const [f, setF] = useState({ entry_date: kpi.frequency === 'bulanan' ? defDate.slice(0, 7) : defDate, value: '', note: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const entry_date = kpi.frequency === 'bulanan' ? `${f.entry_date}-01` : f.entry_date
    const { error } = await supabase.from('kpi_entries').upsert(
      { kpi_id: kpi.id, entry_date, value: Number(f.value), note: f.note || null, updated_by: profile.id, updated_at: new Date().toISOString() },
      { onConflict: 'kpi_id,entry_date' },
    )
    setBusy(false)
    if (error) return setError(error.message)
    await reload()
    done()
  }

  return (
    <form className="form entry-form" onSubmit={save}>
      <div className="row">
        <label>{kpi.frequency === 'bulanan' ? 'Bulan' : 'Tarikh'}
          <input type={kpi.frequency === 'bulanan' ? 'month' : 'date'} required value={f.entry_date} onChange={(e) => setF({ ...f, entry_date: e.target.value })} />
        </label>
        <label>Pencapaian ({kpi.measure})
          <input type="number" step="any" required value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
        </label>
      </div>
      <label>Catatan (pilihan)<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
      <p className="muted">Jika {kpi.frequency === 'bulanan' ? 'bulan' : 'tarikh'} ini sudah ada rekod, nilai lama akan diganti.</p>
      <ErrorText error={error} />
      <button className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
    </form>
  )
}

function EntryList({ list, kpi, canEdit, reload }) {
  if (!list.length) return <p className="muted">Belum ada rekod.</p>
  async function del(e) {
    if (!window.confirm('Padam rekod ini?')) return
    await supabase.from('kpi_entries').delete().eq('id', e.id)
    reload()
  }
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{kpi.frequency === 'bulanan' ? 'Bulan' : 'Tarikh'}</th><th>Pencapaian</th><th>Catatan</th>{canEdit && <th />}</tr></thead>
        <tbody>
          {list.map((e) => (
            <tr key={e.id}>
              <td>{kpi.frequency === 'bulanan'
                ? new Date(e.entry_date).toLocaleDateString('ms-MY', { month: 'long', year: 'numeric' })
                : fmtDate(e.entry_date)}</td>
              <td>{fmtNum(e.value)} {kpi.measure}</td>
              <td>{e.note || '-'}</td>
              {canEdit && <td><button className="btn ghost danger" onClick={() => del(e)}>Padam</button></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
