import { useEffect, useState } from 'react'

// Banner "Pasang aplikasi": Android/Chrome guna prompt rasmi, iPhone tunjuk langkah manual
let deferred = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('pwa-installable')) })
}

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export default function InstallPrompt() {
  const [mode, setMode] = useState(null) // 'android' | 'ios' | null
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    if (isStandalone() || localStorage.getItem('pasang-tutup')) return
    if (isIOS()) { setMode('ios'); return }
    if (deferred) setMode('android')
    const on = () => setMode('android')
    const done = () => setMode(null)
    window.addEventListener('pwa-installable', on)
    window.addEventListener('appinstalled', done)
    return () => { window.removeEventListener('pwa-installable', on); window.removeEventListener('appinstalled', done) }
  }, [])

  if (!mode) return null

  const close = () => { localStorage.setItem('pasang-tutup', '1'); setMode(null) }
  const install = async () => {
    if (mode === 'ios') { setShowSteps(true); return }
    if (!deferred) return
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    if (outcome === 'accepted') setMode(null)
  }

  return (
    <div className="install-bar" role="dialog" aria-label="Pasang aplikasi">
      <img src="/icons/icon-192.png" alt="" />
      <div className="install-text">
        <strong>Pasang Dashboard MARA Pulau Pinang di telefon</strong>
        {showSteps ? (
          <small>Tekan butang <b>Kongsi</b> <ShareIcon /> di bawah skrin Safari, kemudian pilih <b>Tambah ke Skrin Utama</b>.</small>
        ) : (
          <small>Buka terus dari skrin utama seperti aplikasi biasa.</small>
        )}
      </div>
      {!showSteps && <button className="btn primary" onClick={install}>Pasang</button>}
      <button className="install-x" onClick={close} aria-label="Tutup">×</button>
    </div>
  )
}

function ShareIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ verticalAlign: '-2px' }}>
      <path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" />
    </svg>
  )
}
