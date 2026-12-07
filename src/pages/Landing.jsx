import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import CourseCard from '../components/CourseCard.jsx'
import { Empty } from '../components/ui.jsx'
import GoogleButton from '../components/GoogleButton.jsx'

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
          <div><strong>Portal MARA Negeri Pulau Pinang</strong><small>Pencapaian staff & kursus usahawan</small></div>
        </div>
        <Link className="btn ghost" to="/log-masuk">Log masuk</Link>
      </header>

      <section className="hero">
        <div className="container">
          <h1>Kursus untuk usahawan</h1>
          <p>Sertai kursus anjuran unit-unit MARA. Daftar akaun usahawan secara percuma dan mohon terus dalam talian.</p>
          <div className="hero-actions">
            <Link className="btn light" to="/daftar?jenis=usahawan">Daftar sebagai usahawan</Link>
            <GoogleButton label="Daftar / log masuk dengan Google" />
          </div>
        </div>
      </section>

      <main className="container">
        <div className="section-head">
          <h2>📢 Hebahan kursus dibuka</h2>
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
        <p className="muted center footer-note">Staff MARA: log masuk untuk menghantar pencapaian.</p>
      </main>
    </div>
  )
}
