import Count from '../components/Count.jsx'
import { useCallback, useEffect, useState } from 'react'
import { supabase, fmtDate } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { downloadCertificate, openProof } from '../lib/data'
import { Empty, ErrorText, StatusBadge, Tabs } from '../components/ui.jsx'
import Stars from '../components/Stars.jsx'
import StaffDirectory from './StaffDirectory.jsx'

export default function KetuaHome() {
  const { profile } = useAuth()
  const [tab, setTab] = useState('pencapaian')
  const [achievements, setAchievements] = useState([])
  const [staff, setStaff] = useState([])
  const [courses, setCourses] = useState([])
  const [apps, setApps] = useState([])
  const [ratings, setRatings] = useState([])

  const unitId = profile.unit_id

  const load = useCallback(async () => {
    const [a, s, c, ap, rt] = await Promise.all([
      supabase
        .from('achievements')
        .select('*, staff:profiles!achievements_staff_id_fkey(full_name, email, phone), unit:units(name)')
        .eq('unit_id', unitId)
        .order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').eq('unit_id', unitId).in('role', ['staff', 'ketua_unit']).order('full_name'),
      supabase.from('courses').select('*').eq('unit_id', unitId).order('start_date', { ascending: false }),
      supabase
        .from('course_registrations')
        .select('*, course:courses!inner(title, unit_id, start_date)')
        .eq('course.unit_id', unitId)
        .order('created_at', { ascending: false }),
      supabase.from('achievement_ratings').select('*').eq('unit_id', unitId),
    ])
    setAchievements(a.data || [])
    setStaff(s.data || [])
    setCourses(c.data || [])
    setApps(ap.data || [])
    setRatings(rt.data || [])
  }, [unitId])

  useEffect(() => { load() }, [load])

  if (!unitId) return <Empty>Akaun Ketua Unit ini belum ditetapkan unitnya.</Empty>

  const pendingA = achievements.filter((a) => a.status === 'menunggu').length
  const pendingApps = apps.length
  const activeStaff = staff.filter((s) => (s.status || 'aktif') === 'aktif')
  const avg = ratings.length ? ratings.reduce((t, r) => t + r.rating, 0) / ratings.length : 0

  return (
    <>
      <section className="stats">
        <div className="stat"><b><Count value={activeStaff.length} /></b><span>Staf unit</span></div>
        <div className="stat"><b><Count value={pendingA} /></b><span>Pencapaian menunggu</span></div>
        <div className="stat"><b><Count value={pendingApps} /></b><span>Pendaftaran kursus</span></div>
      </section>
      {ratings.length > 0 && (
        <section className="card unit-rating">
          <div>
            <b>Penilaian unit oleh Pengarah</b>
            <p className="muted">{ratings.length} pencapaian dinilai</p>
          </div>
          <div className="center"><span className="rank-score">{avg.toFixed(1)}<small>/5</small></span><br /><Stars value={avg} /></div>
        </section>
      )}
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'pencapaian', label: 'Semakan pencapaian', count: pendingA },
          { id: 'staff', label: 'Senarai staf' },
          { id: 'kursus', label: 'Kursus' },
          { id: 'permohonan', label: 'Pendaftaran kursus' },
        ]}
      />
      {tab === 'pencapaian' && <AchievementReview items={achievements} ratings={ratings} reload={load} />}
      {tab === 'staff' && <StaffDirectory unitId={unitId} />}
      {tab === 'kursus' && <CourseManager courses={courses} apps={apps} unitId={unitId} reload={load} />}
      {tab === 'permohonan' && <Registrations regs={apps} courses={courses} reload={load} />}
    </>
  )
}

function useReview(rpc, reload) {
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  async function review(id, approve) {
    const note = window.prompt(approve ? 'Catatan (pilihan):' : 'Sebab ditolak:')
    if (note === null) return
    setBusyId(id)
    setError('')
    const { data, error } = await supabase.rpc(rpc, { p_id: id, p_approve: approve, p_note: note || null })
    setBusyId(null)
    if (error) setError(error.message)
    await reload()
    return data
  }
  return { review, busyId, error }
}

function AchievementReview({ items, ratings, reload }) {
  const rOf = new Map(ratings.map((r) => [r.achievement_id, r]))
  const [filter, setFilter] = useState('menunggu')
  const { review, busyId, error } = useReview('review_achievement', reload)
  const shown = items.filter((a) => filter === 'semua' || a.status === filter)

  return (
    <>
      <FilterBar value={filter} onChange={setFilter} />
      <ErrorText error={error} />
      {shown.length === 0 ? <Empty>Tiada pencapaian.</Empty> : (
        <div className="list">
          {shown.map((a) => (
            <article key={a.id} className="card item">
              <div className="item-head">
                <h3>{a.title}</h3>
                <StatusBadge status={a.status} />
              </div>
              <p className="muted">{a.staff?.full_name} · {a.category} · {fmtDate(a.achieved_on)}</p>
              {a.description && <p>{a.description}</p>}
              {a.cert_no && <p className="muted">No. sijil: {a.cert_no}</p>}
              {rOf.get(a.id) && (
                <p className="note">Penilaian Pengarah: <Stars value={rOf.get(a.id).rating} size="sm" />{rOf.get(a.id).comment ? ` · ${rOf.get(a.id).comment}` : ''}</p>
              )}
              {a.review_note && <p className="note">Catatan: {a.review_note}</p>}
              <div className="actions">
                {a.proof_path ? (
                  <button className="btn ghost" onClick={() => openProof(a.proof_path)}>Lihat bukti</button>
                ) : <span className="muted">Tiada bukti dilampirkan</span>}
                {a.status === 'menunggu' && (
                  <>
                    <button className="btn success" disabled={busyId === a.id} onClick={() => review(a.id, true)}>Lulus &amp; keluarkan e-sijil</button>
                    <button className="btn ghost danger" disabled={busyId === a.id} onClick={() => review(a.id, false)}>Tolak</button>
                  </>
                )}
                {a.status === 'lulus' && <button className="btn ghost" onClick={() => downloadCertificate(a)}>E-sijil</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}


const EMPTY_COURSE = { title: '', description: '', location: '', start_date: '', end_date: '', capacity: '' }

function CourseManager({ courses, apps, unitId, reload }) {
  const { profile } = useAuth()
  const [form, setForm] = useState(EMPTY_COURSE)
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.from('courses').insert({
      ...form,
      end_date: form.end_date || null,
      capacity: form.capacity ? Number(form.capacity) : null,
      unit_id: unitId,
      created_by: profile.id,
    })
    if (error) return setError(error.message)
    setForm(EMPTY_COURSE)
    setShow(false)
    reload()
  }

  async function toggle(c) {
    await supabase.from('courses').update({ is_open: !c.is_open }).eq('id', c.id)
    reload()
  }

  return (
    <>
      <div className="section-head">
        <h2>Kursus anjuran unit</h2>
        <button className="btn primary" onClick={() => setShow(!show)}>{show ? 'Tutup' : '+ Kursus baru'}</button>
      </div>
      {show && (
        <form className="card form" onSubmit={submit}>
          <label>Nama kursus<input required value={form.title} onChange={set('title')} /></label>
          <label>Keterangan<textarea rows={3} value={form.description} onChange={set('description')} /></label>
          <label>Lokasi<input value={form.location} onChange={set('location')} /></label>
          <div className="row">
            <label>Tarikh mula<input type="date" required value={form.start_date} onChange={set('start_date')} /></label>
            <label>Tarikh tamat<input type="date" value={form.end_date} onChange={set('end_date')} /></label>
            <label>Kapasiti<input type="number" min="1" value={form.capacity} onChange={set('capacity')} /></label>
          </div>
          <ErrorText error={error} />
          <button className="btn primary">Simpan kursus</button>
        </form>
      )}
      {courses.length === 0 ? <Empty>Belum ada kursus.</Empty> : (
        <div className="list">
          {courses.map((c) => {
            const ca = apps.filter((a) => a.course_id === c.id)
            return (
              <article key={c.id} className="card item">
                <div className="item-head">
                  <h3>{c.title}</h3>
                  <span className={`badge ${c.is_open ? 'lulus' : 'ditolak'}`}>{c.is_open ? 'Dibuka' : 'Ditutup'}</span>
                </div>
                <p className="muted">
                  {fmtDate(c.start_date)}{c.end_date ? ` – ${fmtDate(c.end_date)}` : ''}{c.location ? ` · ${c.location}` : ''}
                </p>
                <p className="muted">
                  {ca.length} pendaftar{c.capacity ? ` / ${c.capacity} tempat` : ''}
                </p>
                <div className="actions">
                  <button className="btn ghost" onClick={() => toggle(c)}>{c.is_open ? 'Tutup permohonan' : 'Buka permohonan'}</button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

function Registrations({ regs, courses, reload }) {
  const [course, setCourse] = useState('semua')
  const shown = regs.filter((r) => course === 'semua' || r.course_id === course)
  async function del(r) {
    if (!window.confirm(`Padam pendaftaran ${r.full_name}?`)) return
    await supabase.from('course_registrations').delete().eq('id', r.id)
    reload()
  }
  function exportCsv() {
    const head = ['Kursus', 'Nama', 'Telefon', 'E-mel', 'Perniagaan', 'Catatan', 'Tarikh daftar']
    const lines = shown.map((r) => [r.course?.title, r.full_name, r.phone, r.email, r.business_name, r.note, fmtDate(r.created_at)]
      .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    const blob = new Blob(['﻿' + [head.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'pendaftaran-kursus.csv'
    a.click()
  }
  return (
    <>
      <div className="section-head">
        <select value={course} onChange={(e) => setCourse(e.target.value)} style={{ maxWidth: 320 }}>
          <option value="semua">Semua kursus</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        {shown.length > 0 && <button className="btn ghost" onClick={exportCsv}>Muat turun (Excel)</button>}
      </div>
      {shown.length === 0 ? <Empty>Belum ada pendaftaran.</Empty> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Telefon</th><th>Perniagaan</th><th>Kursus</th><th>Tarikh</th><th /></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>{r.full_name}{r.email ? <small className="muted" style={{ display: 'block' }}>{r.email}</small> : null}</td>
                  <td>{r.phone}</td>
                  <td>{r.business_name || '-'}</td>
                  <td>{r.course?.title}</td>
                  <td>{fmtDate(r.created_at)}</td>
                  <td><button className="btn ghost danger" onClick={() => del(r)}>Padam</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

function FilterBar({ value, onChange }) {
  const opts = [['menunggu', 'Menunggu'], ['lulus', 'Lulus'], ['ditolak', 'Ditolak'], ['semua', 'Semua']]
  return (
    <div className="segmented small">
      {opts.map(([v, l]) => (
        <button key={v} className={value === v ? 'active' : ''} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  )
}
