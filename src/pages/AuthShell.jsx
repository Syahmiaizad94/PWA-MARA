const SIDE = {
  login: { h: <>Selamat <em>kembali</em>.</>, p: 'Log masuk untuk menghantar pencapaian, menyemak permohonan atau memohon kursus anjuran MARA.' },
  daftar: { h: <>Daftar <em>akaun</em> baru.</>, p: 'Akaun staf perlu disahkan oleh Ketua Unit sebelum boleh menghantar pencapaian. Usahawan boleh terus memohon kursus.' },
}

export default function AuthShell({ title, children, side = 'login' }) {
  const s = SIDE[side] || SIDE.login
  return (
    <div className="auth">
      <div className="auth-wrap">
        <div className="auth-side">
          <img src="/logo-mara.jpg" alt="MARA" />
          <h1>{s.h}</h1>
          <p>{s.p}</p>
          <ul className="ticks">
            <li>E-sijil penghargaan automatik</li>
            <li>Semakan terus oleh Ketua Unit</li>
            <li>Penilaian prestasi unit oleh Pengarah</li>
            <li>Permohonan kursus dalam talian</li>
          </ul>
        </div>
        <div className="card auth-card">
          <h1>Portal MARA Negeri Pulau Pinang</h1>
          <p className="muted">{title}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
