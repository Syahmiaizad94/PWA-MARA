import { Link } from 'react-router-dom'
import PublicShell from '../components/PublicShell.jsx'

// Skrin pembuka: pilih Staf atau Usahawan
export default function Landing() {
  return (
    <PublicShell>
      <section className="hero chooser">
        <div className="container">
          <span className="eyebrow fade">Selamat datang</span>
          <h1 className="fade">Portal MARA Negeri Pulau Pinang</h1>
          <p className="fade">Sila pilih kategori pengguna untuk meneruskan.</p>
          <div className="choice-grid">
            <Link to="/staf" className="choice-card fade" style={{ animationDelay: '.15s' }}>
              <span className="choice-icon"><IconStaf /></span>
              <strong>Staf</strong>
              <small>Pencapaian unit, hantar pencapaian dan e-sijil</small>
              <span className="choice-go">Teruskan →</span>
            </Link>
            <Link to="/usahawan" className="choice-card fade" style={{ animationDelay: '.25s' }}>
              <span className="choice-icon"><IconUsahawan /></span>
              <strong>Usahawan</strong>
              <small>Hebahan kursus dan permohonan kursus</small>
              <span className="choice-go">Teruskan →</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  )
}

function IconStaf() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
  )
}
function IconUsahawan() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0V9zM5 13v7h14v-7M10 20v-4h4v4" />
    </svg>
  )
}
