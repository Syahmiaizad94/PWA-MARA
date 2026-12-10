import { fmtDate } from '../lib/supabase'

export function daysLeft(date) {
  const d = Math.ceil((new Date(date) - new Date(new Date().toDateString())) / 86400000)
  if (d <= 0) return 'Bermula hari ini'
  if (d === 1) return 'Esok'
  return `${d} hari lagi`
}

export default function CourseCard({ course, children, badge }) {
  const c = course
  return (
    <article className="card item course-card">
      <div className="course-date">
        <b>{new Date(c.start_date).getDate()}</b>
        <span>{new Date(c.start_date).toLocaleDateString('ms-MY', { month: 'short' })}</span>
      </div>
      <div className="course-body">
        <div className="item-head">
          <h3>{c.title}</h3>
          {badge}
        </div>
        <p className="muted">
          {c.unit?.name} · {fmtDate(c.start_date)}{c.end_date ? ` – ${fmtDate(c.end_date)}` : ''}
          {c.location ? ` · ${c.location}` : ''}
        </p>
        {c.description && <p>{c.description}</p>}
        <p className="muted">
          {daysLeft(c.start_date)}{c.capacity ? ` · ${c.capacity} tempat` : ''}
        </p>
        {children && <div className="actions">{children}</div>}
      </div>
    </article>
  )
}
