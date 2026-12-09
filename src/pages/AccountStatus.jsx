import { useAuth } from '../lib/auth.jsx'

export default function AccountStatus() {
  const { profile, reload } = useAuth()
  const rejected = profile.status === 'ditolak'
  return (
    <section className="card form-card center">
      <div className={`status-icon ${rejected ? 'no' : 'wait'}`}>{rejected ? '✕' : <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>}</div>
      <h2>{rejected ? 'Pendaftaran staf ditolak' : 'Menunggu pengesahan Ketua Unit'}</h2>
      {rejected ? (
        <>
          <p className="muted">Ketua {profile.unit?.name} tidak mengesahkan akaun ini sebagai staf unit tersebut.</p>
          {profile.status_note && <p className="note">Sebab: {profile.status_note}</p>}
          <p className="muted">Jika anda usahawan, sila daftar akaun baru sebagai <b>Usahawan</b>.</p>
        </>
      ) : (
        <>
          <p className="muted">Akaun staf anda dalam <b>{profile.unit?.name}</b> sedang menunggu pengesahan. Anda boleh menghantar pencapaian selepas Ketua Unit mengesahkan akaun ini.</p>
          <button className="btn ghost" onClick={reload}>Semak semula status</button>
        </>
      )}
    </section>
  )
}
