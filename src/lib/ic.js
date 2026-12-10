// No. IC tidak disimpan atau dihantar dalam bentuk asal: hanya hash SHA-256
export const normIC = (ic) => String(ic || '').replace(/\D/g, '')

export async function hashIC(ic) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normIC(ic)))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const emailFromHash = (h) => `s${h.slice(0, 24)}@staf.mara`

export const validIC = (ic) => normIC(ic).length === 12
