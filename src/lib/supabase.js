import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(url, key)

export const ROLE_LABEL = {
  ketua_unit: 'Ketua Unit',
  pic: 'Admin Unit',
  staff: 'Staf',
  usahawan: 'Usahawan',
  pengarah: 'Pengarah',
  timbalan_pengarah: 'Timbalan Pengarah',
}

// PIC unit = Ketua Unit + Admin Unit
export const isPIC = (role) => role === 'ketua_unit' || role === 'pic'
export const isPimpinan = (role) => role === 'pengarah' || role === 'timbalan_pengarah'
export const APP_NAME = 'Dashboard MARA Pulau Pinang'

export const STATUS_LABEL = {
  menunggu: 'Menunggu',
  lulus: 'Lulus',
  ditolak: 'Ditolak',
}

export function fmtDate(d) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}
