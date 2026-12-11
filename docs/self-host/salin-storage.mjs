// Salin semua fail Storage dari Supabase cloud ke Supabase sendiri.
// Dijalankan oleh pindah-data.sh di dalam bekas Docker node:22.
// Perlu env: OLD_URL, OLD_KEY (secret/service_role cloud), NEW_URL, NEW_KEY (SUPABASE_SECRET_KEY sendiri)
import { createClient } from '@supabase/supabase-js'

const { OLD_URL, OLD_KEY, NEW_URL, NEW_KEY } = process.env
for (const [k, v] of Object.entries({ OLD_URL, OLD_KEY, NEW_URL, NEW_KEY })) {
  if (!v) { console.error(`[GAGAL] ${k} tidak diberi`); process.exit(1) }
}
const opts = { auth: { persistSession: false, autoRefreshToken: false } }
const lama = createClient(OLD_URL, OLD_KEY, opts)
const baru = createClient(NEW_URL, NEW_KEY, opts)

// Senarai semua fail dalam satu bucket (termasuk sub-folder)
async function senaraiFail(bucket, folder = '') {
  const hasil = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await lama.storage.from(bucket).list(folder, { limit: 1000, offset })
    if (error) throw new Error(`list ${bucket}/${folder}: ${error.message}`)
    for (const item of data) {
      const laluan = folder ? `${folder}/${item.name}` : item.name
      if (item.id === null) hasil.push(...await senaraiFail(bucket, laluan)) // folder
      else hasil.push({ laluan, jenis: item.metadata?.mimetype })
    }
    if (data.length < 1000) break
  }
  return hasil
}

const { data: buckets, error: bErr } = await lama.storage.listBuckets()
if (bErr) { console.error('[GAGAL] Tidak dapat baca bucket cloud:', bErr.message); process.exit(1) }

const { data: bucketBaru = [] } = await baru.storage.listBuckets()
let jumlah = 0, gagal = 0
for (const b of buckets) {
  if (!bucketBaru?.some(x => x.id === b.id)) {
    const { error } = await baru.storage.createBucket(b.id, {
      public: b.public, fileSizeLimit: b.file_size_limit ?? undefined,
      allowedMimeTypes: b.allowed_mime_types ?? undefined,
    })
    if (error) { console.error(`[GAGAL] cipta bucket ${b.id}:`, error.message); process.exit(1) }
  }
  const fail = await senaraiFail(b.id)
  console.log(`Bucket "${b.id}": ${fail.length} fail`)
  for (const f of fail) {
    const { data: blob, error: dErr } = await lama.storage.from(b.id).download(f.laluan)
    if (dErr) { gagal++; console.error(`  [GAGAL] muat turun ${f.laluan}: ${dErr.message}`); continue }
    const { error: uErr } = await baru.storage.from(b.id).upload(f.laluan, blob, {
      upsert: true, contentType: f.jenis || blob.type || 'application/octet-stream',
    })
    if (uErr) { gagal++; console.error(`  [GAGAL] muat naik ${f.laluan}: ${uErr.message}`); continue }
    jumlah++
    if (jumlah % 20 === 0) console.log(`  ...${jumlah} fail disalin`)
  }
}
console.log(`[OK] ${jumlah} fail disalin, ${gagal} gagal.`)
if (gagal) { console.log('Jalankan semula pindah-data.sh dan pilih "salin Storage sahaja" untuk cuba lagi.'); process.exit(1) }
