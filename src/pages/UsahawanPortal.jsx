import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import PublicShell from '../components/PublicShell.jsx'
import CourseCard from '../components/CourseCard.jsx'
import { Empty, ErrorText } from '../components/ui.jsx'

const EMPTY = { full_name: '', phone: '', email: '', business_name: '', note: '' }

// Halaman usahawan: info kursus dan borang daftar (tanpa akaun)
export default function UsahawanPortal() {
  const [courses, setCourses] = useState(null)
  const [counts, setCounts] = useState({})
  const [openId, setOpenId] = useState(null)
  const [done, setDone] = useState({})

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    supabase
      .from('courses')
      .select('id, title, description, location, start_date, end_date, capacity, unit:units(name)')
      .eq('is_open', true)
      .gte('start_date', today)
      .order('start_date')
      .then(({ data }) => setCourses(data || []))
    supabase.rpc('course_registration_counts').then(({ data }) =>
      setCounts(Object.fromEntries((data || []).map((r) => [r.course_id, Number(r.total)]))))
  }, [])

  return (
    <PublicShell back>
      <section className="hero">
        <div className="container">
          <span className="eyebrow">Usahawan</span>
          <h1>Kursus untuk usahawan</h1>
          <p>Kursus anjuran unit-unit MARA Negeri Pulau Pinang. Pilih kursus dan isi borang pendaftaran. Tidak perlu daftar akaun.</p>
        </div>
      </section>

      <main className="container">
        <div className="section-head">
          <h2>Kursus dibuka</h2>
          {courses && <span className="muted">{courses.length} kursus</span>}
        </div>
        {courses === null ? (
          <p className="muted center">Memuatkan kursus…</p>
        ) : courses.length === 0 ? (
          <Empty>Tiada kursus dibuka buat masa ini. Sila semak semula nanti.</Empty>
        ) : (
          <div className="list">
            {courses.map((c) => {
              const full = c.capacity && (counts[c.id] || 0) >= c.capacity
              return (
                <div key={c.id}>
                  <CourseCard course={c} badge={full ? <span className="badge ditolak">Penuh</span> : null}>
                    {done[c.id] ? (
                      <span className="badge lulus">Pendaftaran diterima</span>
                    ) : !full && (
                      <button className="btn primary" onClick={() => setOpenId(openId === c.id ? null : c.id)}>
                        {openId === c.id ? 'Tutup borang' : 'Daftar kursus'}
                      </button>
                    )}
                  </CourseCard>
                  {openId === c.id && !done[c.id] && (
                    <RegisterForm course={c} onDone={() => { setDone({ ...done, [c.id]: true }); setOpenId(null) }} />
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
    </PublicShell>
  )
}

function RegisterForm({ course, onDone }) {
  const [f, setF] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.from('course_registrations').insert({
      course_id: course.id,
      full_name: f.full_name.trim(),
      phone: f.phone.trim(),
      email: f.email.trim() || null,
      business_name: f.business_name.trim() || null,
      note: f.note.trim() || null,
    })
    setBusy(false)
    if (error) return setError('Pendaftaran tidak berjaya. Sila semak maklumat dan cuba lagi.')
    onDone()
  }

  return (
    <form className="card form reg-form" onSubmit={submit}>
      <h3>Borang pendaftaran: {course.title}</h3>
      <label>Nama penuh *<input required minLength={2} value={f.full_name} onChange={set('full_name')} autoComplete="name" /></label>
      <div className="row">
        <label>No. telefon *<input required type="tel" minLength={8} value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="012-3456789" /></label>
        <label>E-mel<input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
      </div>
      <label>Nama perniagaan<input value={f.business_name} onChange={set('business_name')} /></label>
      <label>Catatan<textarea rows={2} value={f.note} onChange={set('note')} placeholder="Contoh: jenis perniagaan, soalan kepada penganjur" /></label>
      <ErrorText error={error} />
      <button className="btn primary" disabled={busy}>{busy ? 'Menghantar…' : 'Hantar pendaftaran'}</button>
      <p className="muted">Pihak unit akan menghubungi anda melalui telefon untuk pengesahan.</p>
    </form>
  )
}
