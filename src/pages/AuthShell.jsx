export default function AuthShell({ title, children }) {
  return (
    <div className="auth">
      <div className="card auth-card">
        <img src="/logo-mara.jpg" alt="MARA" className="auth-logo" />
        <h1>Portal MARA Negeri Pulau Pinang</h1>
        <p className="muted">{title}</p>
        {children}
      </div>
    </div>
  )
}
