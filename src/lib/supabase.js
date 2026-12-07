import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = createClient(url, key)

export const ROLE_LABEL = {
  ketua_unit: 'Ketua Unit',
  staff: 'Staff',
  usahawan: 'Usahawan',
  pengarah: 'Pengarah',
}

export const STATUS_LABEL = {
  menunggu: 'Menunggu',
  lulus: 'Lulus',
  ditolak: 'Ditolak',
}

export function fmtDate(d) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })
}
