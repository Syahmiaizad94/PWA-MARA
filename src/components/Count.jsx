import { useEffect, useRef, useState } from 'react'

// Nombor mengira naik (animasi Design 1)
export default function Count({ value, decimals }) {
  const n = typeof value === 'number' ? value : parseFloat(value)
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    if (Number.isNaN(n)) return
    const start = from.current, t0 = performance.now(), dur = 1200
    let raf
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3)
      setShown(start + (n - start) * e)
      if (p < 1) raf = requestAnimationFrame(step); else from.current = n
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [n])
  if (Number.isNaN(n)) return value
  const d = decimals ?? (String(value).includes('.') ? 1 : 0)
  return shown.toFixed(d)
}
