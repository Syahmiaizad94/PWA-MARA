export default function Stars({ value = 0, onChange, size = 'md' }) {
  return (
    <span className={`stars ${size} ${onChange ? 'input' : ''}`} aria-label={`${value} bintang`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} type="button" className={n <= value ? 'on' : ''} onClick={() => onChange(n)} aria-label={`${n} bintang`}>★</button>
        ) : (
          <span key={n} className={n <= Math.round(value) ? 'on' : ''}>★</span>
        ),
      )}
    </span>
  )
}
