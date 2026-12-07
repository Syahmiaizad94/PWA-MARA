import { supabase } from './supabase'

export const CATEGORIES = [
  'Anugerah',
  'Pertandingan',
  'Inovasi',
  'Penerbitan / Penulisan',
  'Sijil Profesional',
  'Khidmat Komuniti',
  'Lain-lain',
]

export async function openProof(path) {
  const { data, error } = await supabase.storage.from('bukti').createSignedUrl(path, 300)
  if (error) throw error
  window.open(data.signedUrl, '_blank', 'noopener')
}

export async function downloadCertificate(achievement) {
  const { data: name } = await supabase.rpc('reviewer_name', { p_id: achievement.reviewed_by })
  const { generateCertificate } = await import('./certificate')
  await generateCertificate(achievement, name)
}
