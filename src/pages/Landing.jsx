import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import CourseCard from '../components/CourseCard.jsx'
import Count from '../components/Count.jsx'
import { Empty } from '../components/ui.jsx'

// Tajuk muncul perkataan demi perkataan
function Words({ text, em }) {
  let i = 0
  const parts = text.split(' ').map((w) => {
    const k = i++
    const isEm = em && w.replace(/[,.]/g, '') === em
    return <span key={k}><span className="w" style={{ animationDelay: `${0.1 + k * 0.07}s` }}>{isEm ? <em>{w}</em> : w}</span>{' '}</span>
  })
  return <h1>{parts}</h1>
}

export default function Landing() {
  const [courses, setCourses] = useState(null)

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    supabase
      .from('courses')
      .select('id, title, description, location, start_date, end_date, capacity, unit:units(name)')
      .eq('is_open', true)
      .gte('start_date', today)
      .order('start_date')
      .then(({ data }) => setCourses(data || []))
  }, [])

  return (
    <div className="landing">
      <header className="topbar">
        <div className="brand">
          <img src="/logo-mara.jpg" alt="MARA" />
          <div><strong>Portal MARA</strong><small>Negeri Pulau Pinang</small></div>
        </div>
        <Link className="btn ghost" to="/log-masuk">Log masuk</Link>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow fade">Portal staf &amp; usahawan</span>
            <Words text="Pencapaian staf dan kursus usahawan dalam satu portal." em="portal" />
            <p className="fade">Staf menghantar pencapaian berserta bukti untuk disemak oleh Ketua Unit. Pencapaian yang diluluskan menerima e-sijil penghargaan dan dinilai oleh Pengarah. Usahawan boleh memohon kursus anjuran unit-unit MARA Negeri Pulau Pinang.</p>
            <div className="hero-actions fade">
              <Link className="btn light" to="/daftar?jenis=usahawan">Daftar sebagai usahawan</Link>
              <Link className="btn outline" to="/log-masuk">Log masuk</Link>
            </div>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><b><Count value={7} /></b><span>Unit di bawah satu portal</span></div>
            <div className="hero-stat"><b><Count value={courses ? courses.length : 0} /></b><span>Kursus dibuka untuk usahawan</span></div>
            <div className="hero-stat"><b>1–5★</b><span>Penilaian prestasi unit oleh Pengarah</span></div>
          </div>
        </div>
      </section>

      <main className="container">
        <div className="section-head">
          <h2>Hebahan kursus dibuka</h2>
          {courses && <span className="muted">{courses.length} kursus</span>}
        </div>
        {courses === null ? (
          <p className="muted center">Memuatkan kursus…</p>
        ) : courses.length === 0 ? (
          <Empty>Tiada kursus dibuka buat masa ini. Sila semak semula nanti.</Empty>
        ) : (
          <div className="list">
            {courses.map((c) => (
              <CourseCard key={c.id} course={c}>
                <Link className="btn primary" to="/log-masuk">Mohon kursus</Link>
              </CourseCard>
            ))}
          </div>
        )}
        <p className="muted center footer-note">Staf MARA boleh log masuk untuk menghantar pencapaian.</p>
      </main>
      <footer className="landing-foot"><div className="container"><b>MARA Negeri Pulau Pinang</b><span>© 2026 Portal MARA Negeri Pulau Pinang</span></div></footer>
    </div>
  )
}
