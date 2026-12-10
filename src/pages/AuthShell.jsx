export default function AuthShell({ title, children }) {
  return (
    <div className="auth">
      <div className="auth-wrap">
        <div className="auth-side">
          <img src="/logo-mara.jpg" alt="MARA" />
          <h1>Dashboard MARA Pulau Pinang</h1>
          <p>Untuk kegunaan staf MARA Negeri Pulau Pinang sahaja. Akaun didaftarkan oleh PIC unit masing-masing.</p>
          <ul className="ticks">
            <li>Prestasi KPI 7 unit</li>
            <li>Sasaran dan pencapaian dikemas kini oleh PIC</li>
            <li>Pencapaian staf dan e-sijil</li>
          </ul>
        </div>
        <div className="card auth-card">
          <h1>Dashboard MARA Pulau Pinang</h1>
          <p className="muted">{title}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
