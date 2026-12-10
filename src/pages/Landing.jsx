import { Link } from 'react-router-dom'
import { isStandalone } from '../components/InstallPrompt.jsx'

// Skrin pembuka: logo rasmi beranimasi, pilih Staf MARA atau Usahawan
export default function Landing() {
  return (
    <div className="opening">
      <div className="op-bg" aria-hidden="true"><span /><span /><span /></div>
      <main className="op-main">
        <div className="op-logo">
          <svg className="op-ring" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="92" className="op-ring-a" />
            <circle cx="100" cy="100" r="82" className="op-ring-b" />
          </svg>
          <span className="op-halo" aria-hidden="true" />
          <img src="/logo-mara.jpg" alt="Logo Majlis Amanah Rakyat (MARA)" />
        </div>
        <span className="op-eyebrow op-in" style={{ animationDelay: '.9s' }}>Majlis Amanah Rakyat</span>
        <h1 className="op-in" style={{ animationDelay: '1.05s' }}>Dashboard <b>MARA</b><br />Pulau Pinang</h1>
        <span className="op-line op-in" style={{ animationDelay: '1.2s' }} />
        <p className="op-in" style={{ animationDelay: '1.3s' }}>Sila pilih untuk meneruskan</p>

        <div className="op-choices">
          <Link to="/staf" className="op-card op-in" style={{ animationDelay: '1.45s' }}>
            <span className="op-icon"><IconStaf /></span>
            <span className="op-text"><strong>Staf MARA</strong><small>Dashboard KPI &amp; pencapaian</small></span>
            <span className="op-arrow">→</span>
          </Link>
          <Link to="/usahawan" className="op-card op-in" style={{ animationDelay: '1.6s' }}>
            <span className="op-icon"><IconUsahawan /></span>
            <span className="op-text"><strong>Usahawan</strong><small>Info &amp; pendaftaran kursus</small></span>
            <span className="op-arrow">→</span>
          </Link>
        </div>

        {!isStandalone() && (
          <button type="button" className="op-install op-in" style={{ animationDelay: '1.75s' }}
            onClick={() => window.dispatchEvent(new Event('pwa-show-install'))}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M12 7v7M9 11l3 3 3-3" /></svg>
            Pasang app di telefon
          </button>
        )}
      </main>
      <footer className="op-foot op-in" style={{ animationDelay: '1.8s' }}>© 2026 Majlis Amanah Rakyat · Negeri Pulau Pinang</footer>
    </div>
  )
}

function IconStaf() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
  )
}
function IconUsahawan() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9zM5 13v7h14v-7M10 20v-4h4v4" />
    </svg>
  )
}
