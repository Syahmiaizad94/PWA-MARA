import { STATUS_LABEL } from '../lib/supabase'

export function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{STATUS_LABEL[status] || status}</span>
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <nav className="tabs">
      {tabs.map((t) => (
        <button key={t.id} className={active === t.id ? 'active' : ''} onClick={() => onChange(t.id)}>
          {t.label}
          {t.count ? <span className="count">{t.count}</span> : null}
        </button>
      ))}
    </nav>
  )
}

export function Empty({ children }) {
  return <p className="empty">{children}</p>
}

export function ErrorText({ error }) {
  if (!error) return null
  return <p className="error">{error}</p>
}
