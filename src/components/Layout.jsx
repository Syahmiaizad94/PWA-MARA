import { NavLink } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { ROLE_LABEL } from '../lib/supabase'

export default function Layout({ children, nav = [] }) {
  const { profile, signOut } = useAuth()
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/logo-mara.jpg" alt="MARA" />
          <div>
            <strong>Dashboard MARA Pulau Pinang</strong>
            {profile && (
              <small>
                {profile.full_name} · {ROLE_LABEL[profile.role]}
                {profile.unit ? ` · ${profile.unit.name}` : ''}
              </small>
            )}
          </div>
        </div>
        <button className="btn ghost" onClick={signOut}>Log keluar</button>
      </header>
      {nav.length > 1 && (
        <nav className="mainnav">
          <div className="container">
            {nav.map((n) => <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>)}
          </div>
        </nav>
      )}
      <main className="container">{children}</main>
    </div>
  )
}
