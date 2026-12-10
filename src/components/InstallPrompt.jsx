import { useEffect, useState } from 'react'

// Banner "Pasang aplikasi": Android/Chrome guna prompt rasmi, selain itu tunjuk langkah manual.
// Boleh dibuka semula bila-bila masa: window.dispatchEvent(new Event('pwa-show-install'))
let deferred = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('pwa-installable')) })
}

export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export default function InstallPrompt() {
  const [open, setOpen] = useState(false)
  const [steps, setSteps] = useState(false)

  useEffect(() => {
    if (isStandalone()) return
    if (!localStorage.getItem('pasang-tutup') && (isIOS() || deferred)) setOpen(true)
    const on = () => { if (!localStorage.getItem('pasang-tutup')) setOpen(true) }
    const show = () => { setSteps(!deferred); setOpen(true) }
    const done = () => setOpen(false)
    window.addEventListener('pwa-installable', on)
    window.addEventListener('pwa-show-install', show)
    window.addEventListener('appinstalled', done)
    return () => {
      window.removeEventListener('pwa-installable', on)
      window.removeEventListener('pwa-show-install', show)
      window.removeEventListener('appinstalled', done)
    }
  }, [])

  if (!open) return null

  const close = () => { localStorage.setItem('pasang-tutup', '1'); setOpen(false); setSteps(false) }
  const install = async () => {
    if (!deferred) { setSteps(true); return }
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    deferred = null
    if (outcome === 'accepted') setOpen(false)
  }

  return (
    <div className="install-bar" role="dialog" aria-label="Pasang aplikasi">
      <img src="/icons/icon-192.png" alt="" />
      <div className="install-text">
        <strong>Pasang app di telefon</strong>
        {!steps ? (
          <small>Buka terus dari skrin utama seperti aplikasi biasa.</small>
        ) : isIOS() ? (
          <small>Di <b>Safari</b>: tekan butang <b>Kongsi</b> <ShareIcon /> di bawah skrin, kemudian pilih <b>Tambah ke Skrin Utama</b>.</small>
        ) : (
          <small>Di <b>Chrome</b>: tekan menu <b>⋮</b> di penjuru atas kanan, kemudian pilih <b>Pasang aplikasi</b> atau <b>Tambah ke skrin utama</b>.</small>
        )}
      </div>
      {!steps && <button className="btn primary" onClick={install}>Pasang</button>}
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
