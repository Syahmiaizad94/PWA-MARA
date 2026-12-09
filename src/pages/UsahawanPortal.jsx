import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PublicShell from '../components/PublicShell.jsx'
import CourseCard from '../components/CourseCard.jsx'
import { Empty } from '../components/ui.jsx'

// Halaman Usahawan: hebahan kursus yang dibuka
export default function UsahawanPortal() {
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
    <PublicShell back action={<Link className="btn ghost" to="/log-masuk">Log masuk</Link>}>
      <section className="hero">
        <div className="container">
          <span className="eyebrow fade">Usahawan</span>
          <h1 className="fade">Hebahan kursus</h1>
          <p className="fade">Kursus anjuran unit-unit MARA Negeri Pulau Pinang yang dibuka untuk usahawan. Daftar akaun atau log masuk untuk memohon.</p>
          <div className="hero-actions fade">
            <Link className="btn light" to="/daftar?jenis=usahawan">Daftar sebagai usahawan</Link>
            <Link className="btn outline" to="/log-masuk">Log masuk</Link>
          </div>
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
            {courses.map((c) => (
              <CourseCard key={c.id} course={c}>
                <Link className="btn primary" to="/log-masuk">Mohon kursus</Link>
              </CourseCard>
            ))}
          </div>
        )}
      </main>
    </PublicShell>
  )
}
