import { useCallback, useEffect, useState } from 'react'
import { supabase, fmtDate } from '../lib/supabase'
import { useAuth } from '../lib/auth.jsx'
import { Empty, ErrorText, StatusBadge, Tabs } from '../components/ui.jsx'

export default function UsahawanHome() {
  const { profile } = useAuth()
  const [tab, setTab] = useState('kursus')
  const [courses, setCourses] = useState([])
  const [apps, setApps] = useState([])
  const [unitFilter, setUnitFilter] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [c, a] = await Promise.all([
      supabase.from('courses').select('*, unit:units(id, name)').order('start_date'),
      supabase
        .from('course_applications')
        .select('*, course:courses(title, start_date, end_date, location, unit:units(name))')
        .eq('usahawan_id', profile.id)
        .order('created_at', { ascending: false }),
    ])
    setCourses(c.data || [])
    setApps(a.data || [])
  }, [profile.id])

  useEffect(() => { load() }, [load])

  async function apply(course) {
    const note = window.prompt(`Mohon kursus "${course.title}".\nCatatan / sebab memohon (pilihan):`)
    if (note === null) return
    setError('')
    const { error } = await supabase
      .from('course_applications')
      .insert({ course_id: course.id, usahawan_id: profile.id, note: note || null })
    if (error) setError(error.code === '23505' ? 'Anda sudah memohon kursus ini.' : error.message)
    load()
  }

  async function cancel(a) {
    if (!window.confirm('Batalkan permohonan ini?')) return
    await supabase.from('course_applications').delete().eq('id', a.id)
    load()
  }

  const applied = new Map(apps.map((a) => [a.course_id, a]))
  const units = [...new Map(courses.map((c) => [c.unit.id, c.unit])).values()]
  const today = new Date().toISOString().slice(0, 10)
  const open = courses.filter((c) => c.is_open && (c.end_date || c.start_date) >= today && (!unitFilter || c.unit.id === unitFilter))

  return (
    <>
      <section className="welcome card">
        <h2>Selamat datang, {profile.full_name}</h2>
        <p className="muted">Lihat kursus yang dianjurkan oleh unit-unit MARA dan mohon terus di sini. Permohonan akan disemak oleh ketua unit penganjur.</p>
      </section>
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'kursus', label: 'Kursus dibuka', count: open.length },
          { id: 'permohonan', label: 'Permohonan saya', count: apps.length },
        ]}
      />
      <ErrorText error={error} />
      {tab === 'kursus' && (
        <>
          {units.length > 1 && (
            <select className="filter" value={unitFilter} onChange={(e) => setUnitFilter(e.target.value)}>
              <option value="">Semua unit</option>
              {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          )}
          {open.length === 0 ? <Empty>Tiada kursus dibuka buat masa ini.</Empty> : (
            <div className="list">
              {open.map((c) => {
                const a = applied.get(c.id)
                return (
                  <article key={c.id} className="card item">
                    <div className="item-head">
                      <h3>{c.title}</h3>
                      {a && <StatusBadge status={a.status} />}
                    </div>
                    <p className="muted">
                      {c.unit.name} · {fmtDate(c.start_date)}{c.end_date ? ` – ${fmtDate(c.end_date)}` : ''}
                      {c.location ? ` · ${c.location}` : ''}
                    </p>
                    {c.description && <p>{c.description}</p>}
                    {c.capacity && <p className="muted">Kapasiti: {c.capacity} peserta</p>}
                    <div className="actions">
                      {a ? <span className="muted">Anda sudah memohon</span> : (
                        <button className="btn primary" onClick={() => apply(c)}>Mohon kursus</button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
      {tab === 'permohonan' && (
        apps.length === 0 ? <Empty>Belum ada permohonan.</Empty> : (
          <div className="list">
            {apps.map((a) => (
              <article key={a.id} className="card item">
                <div className="item-head">
                  <h3>{a.course?.title}</h3>
                  <StatusBadge status={a.status} />
                </div>
                <p className="muted">{a.course?.unit?.name} · {fmtDate(a.course?.start_date)}{a.course?.location ? ` · ${a.course.location}` : ''}</p>
                <p className="muted">Dimohon pada {fmtDate(a.created_at)}</p>
                {a.review_note && <p className="note">Catatan ketua unit: {a.review_note}</p>}
                {a.status === 'menunggu' && (
                  <div className="actions"><button className="btn ghost danger" onClick={() => cancel(a)}>Batal permohonan</button></div>
                )}
              </article>
            ))}
          </div>
        )
      )}
    </>
  )
}
