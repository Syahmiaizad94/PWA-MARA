// Kesan riak bila butang ditekan (Design 1)
export function installRipple() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.btn'); if (!b) return
    const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height)
    s.className = 'ripple'
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`
    b.appendChild(s); setTimeout(() => s.remove(), 600)
  })
}
