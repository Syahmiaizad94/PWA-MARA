import { useAuth } from '../lib/auth.jsx'
import { ROLE_LABEL } from '../lib/supabase'

export default function Layout({ children }) {
  const { profile, signOut } = useAuth()
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/logo-mara.jpg" alt="MARA" />
          <div>
            <strong>Portal MARA Negeri Pulau Pinang</strong>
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
      <main className="container">{children}</main>
    </div>
  )
}
