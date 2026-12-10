import { Link } from 'react-router-dom'

// Kerangka halaman awam: topbar, kandungan, footer
export default function PublicShell({ back, action, children }) {
  return (
    <div className="landing">
      <header className="topbar">
        <Link to="/" className="brand" style={{ textDecoration: 'none' }}>
          <img src="/logo-mara.jpg" alt="MARA" />
          <div><strong>Dashboard MARA Pulau Pinang</strong><small>MARA Negeri Pulau Pinang</small></div>
        </Link>
        {action}
      </header>
      {back && <div className="container back-row"><Link to="/" className="back-link">← Tukar pilihan</Link></div>}
      {children}
      <footer className="landing-foot"><div className="container"><b>MARA Negeri Pulau Pinang</b><span>© 2026 Dashboard MARA Pulau Pinang</span></div></footer>
    </div>
  )
}
