# Portal MARA Negeri Pulau Pinang (PWA)

Aplikasi web progresif (boleh dipasang di telefon) untuk MARA.

## Peranan

| Peranan | Boleh buat |
|---|---|
| **Staff** | Daftar, hantar pencapaian, muat naik bukti (PDF/gambar), muat turun e-sijil bila lulus |
| **Ketua Unit** | Lihat semua staff dalam unit, semak & lulus/tolak pencapaian (lulus = e-sijil penghargaan dijana automatik), cipta kursus, lulus/tolak permohonan kursus |
| **Usahawan** | Daftar, lihat kursus yang dibuka oleh unit, mohon kursus, lihat status permohonan |

Pendaftaran mengumpul nama, emel, no. telefon dan unit. Daftar sendiri hanya boleh sebagai
Staff atau Usahawan. **Ketua Unit dilantik oleh admin** (lihat di bawah) supaya tiada sesiapa boleh
melantik diri sendiri.

## Teknologi

- React + Vite + `vite-plugin-pwa` (manifest, service worker, ikon logo MARA)
- Supabase: Auth, Postgres (RLS), Storage (bucket peribadi `bukti`)
- E-sijil dijana sebagai PDF (jsPDF) dengan no. sijil unik `MARA/SP/<tahun>/<nombor>` yang
  ditetapkan oleh pangkalan data semasa ketua unit meluluskan.

## Jalankan secara lokal

```bash
cp .env.example .env
npm install
npm run dev
```

## Pangkalan data

Migrasi ada di `supabase/migrations/`. Ia sudah dipasang pada projek Supabase "PWA MARA".

### Lantik ketua unit

Selepas pengguna mendaftar sebagai Staff, jalankan dalam SQL Editor Supabase:

```sql
update public.profiles set role = 'ketua_unit' where email = 'emel@ketua.com';
```

### Tambah / tukar unit

```sql
insert into public.units (name) values ('Unit Baharu');
```

## Deploy (Vercel)

Tetapkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` dalam tetapan projek Vercel.
`vercel.json` mengalihkan semua laluan ke `index.html`.

Dalam Supabase > Authentication > URL Configuration, tetapkan **Site URL** kepada URL Vercel
supaya pautan pengesahan emel kembali ke app.

## Self-host Supabase (pelayan MARA sendiri)

Panduan langkah demi langkah dan skrip untuk pindah backend dari Supabase cloud ke pelayan sendiri: [docs/self-host/README.md](docs/self-host/README.md)
