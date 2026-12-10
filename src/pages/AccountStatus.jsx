import { useAuth } from '../lib/auth.jsx'

export default function AccountStatus() {
  const { profile, reload } = useAuth()
  const rejected = profile.status === 'ditolak'
  return (
    <section className="card form-card center">
      <div className={`status-icon ${rejected ? 'no' : 'wait'}`}>{rejected ? '✕' : <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>}</div>
      <h2>{rejected ? 'Akaun tidak aktif' : 'Akaun belum aktif'}</h2>
      {rejected ? (
        <>
          <p className="muted">Akaun ini telah dikeluarkan dari senarai staf {profile.unit?.name || 'unit'}.</p>
          {profile.status_note && <p className="note">{profile.status_note}</p>}
          <p className="muted">Sila hubungi Ketua Unit atau Admin Unit anda.</p>
        </>
      ) : (
        <>
          <p className="muted">Akaun anda belum diaktifkan oleh PIC unit. Sila hubungi Ketua Unit atau Admin Unit anda.</p>
          <button className="btn ghost" onClick={reload}>Semak semula status</button>
        </>
      )}
    </section>
  )
}
