# Panduan: Pindah Supabase ke Pelayan MARA Sendiri (Self-Host)

Panduan ini untuk **orang yang tidak pernah urus pelayan**. Setiap arahan diterangkan: apa ia buat dan kenapa. Ikut ikut urutan, jangan langkau.

Hasil akhir: app **Dashboard MARA Pulau Pinang** (di Vercel) terus berjalan seperti biasa, tetapi semua data (akaun, KPI, pencapaian, fail bukti) disimpan di **pelayan milik MARA**, bukan di Supabase cloud.

---

## Isi kandungan

0. [Baca dulu: patutkah buat ini?](#0-baca-dulu-patutkah-buat-ini)
1. [Istilah asas](#1-istilah-asas)
2. [Senarai keperluan](#2-senarai-keperluan)
3. [Dapatkan pelayan](#3-dapatkan-pelayan)
4. [Sediakan domain (DNS)](#4-sediakan-domain-dns)
5. [Masuk ke pelayan (SSH)](#5-masuk-ke-pelayan-ssh)
6. [Pasang Supabase (satu arahan)](#6-pasang-supabase-satu-arahan)
7. [Pindah data dari Supabase cloud & tukar app](#7-pindah-data-dari-supabase-cloud--tukar-app)
8. [Semakan selepas pindah](#8-semakan-selepas-pindah)
9. [Backup & pulih](#9-backup--pulih)
10. [Penjagaan rutin](#10-penjagaan-rutin)
11. [Masalah biasa](#11-masalah-biasa)
12. [Fail dalam folder ini & rujukan rasmi](#12-fail-dalam-folder-ini--rujukan-rasmi)

---

## 0. Baca dulu: patutkah buat ini?

| | Supabase cloud (sekarang) | Supabase sendiri (self-host) |
|---|---|---|
| Kawalan data | Data di pusat data Supabase (Singapura) | Data di pelayan MARA sendiri |
| Kos | Pelan percuma sekarang; pelan berbayar jika app membesar | Kos pelayan (sewa VPS bulanan, atau pelayan sedia ada MARA) |
| Siapa jaga | Supabase (kemas kini, backup, keselamatan) | **MARA sendiri** (kemas kini, backup, pantau) |
| Jika pelayan rosak | Supabase urus | MARA perlu pulihkan daripada backup |

**Perkara penting:** self-host bukan "percuma". Ia tukar bil langganan kepada **kos pelayan + masa staf IT**. Ia sesuai jika MARA perlukan kawalan penuh ke atas data (contoh: dasar data kerajaan), atau sudah ada pelayan yang boleh digunakan.

**Saiz data sekarang (Disember 2026):** pangkalan data 12 MB, 31 akaun, tiada fail bukti lagi. Jadi pemindahan akan cepat (beberapa minit).

> **Cadangan:** buat dahulu pada pelayan ujian dengan `--ujian` (Bahagian 6) untuk biasakan diri, sebelum pindah betul-betul.

---

## 1. Istilah asas

| Istilah | Maksud mudah |
|---|---|
| **Pelayan (server)** | Komputer yang hidup 24 jam, disambung ke internet. Tiada skrin; kita kawal dari jauh. |
| **VPS** | Pelayan "sewa" di internet (contoh: DigitalOcean, AWS Lightsail, penyedia tempatan Malaysia). Bayar bulanan. |
| **Ubuntu** | Sistem pengendalian (macam Windows) yang biasa untuk pelayan. Kita guna **Ubuntu 24.04 LTS**. |
| **SSH** | Cara "masuk" ke pelayan dari komputer anda melalui tetingkap arahan (terminal). |
| **Terminal** | Tetingkap hitam tempat taip arahan. Windows: *PowerShell*. Mac: *Terminal*. |
| **sudo** | Perkataan di depan arahan yang bermaksud "jalankan sebagai pentadbir". Pelayan akan minta kata laluan anda. |
| **Docker** | Perisian yang jalankan Supabase dalam "kotak" (container) yang kemas. Skrip akan pasangkan. |
| **Supabase** | Sistem di belakang app: pangkalan data (Postgres), log masuk, simpan fail. |
| **Domain / DNS** | Nama alamat seperti `api.contoh.my`. DNS ialah "buku telefon" yang hubungkan nama itu ke alamat IP pelayan. |
| **HTTPS** | Sambungan berkunci (ikon mangga di pelayar). **Wajib**; app di Vercel tidak boleh guna pelayan tanpa HTTPS. |
| **Studio** | Papan pemuka Supabase (macam dashboard supabase.com) yang berjalan di pelayan sendiri. |
| **.env** | Fail di pelayan yang simpan **semua kata laluan dan kunci**. Sangat rahsia. |

---

## 2. Senarai keperluan

Tandakan setiap satu sebelum mula:

- [ ] **Pelayan** Ubuntu 24.04 (atau 22.04): sekurang-kurangnya **4 GB RAM, 2 CPU, 40 GB SSD** (disyorkan 8 GB RAM, 80 GB). Lihat Bahagian 3.
- [ ] **Alamat IP awam** pelayan (contoh `203.0.113.10`).
- [ ] **Domain** yang anda boleh ubah rekod DNS (contoh `api.mara-pp.my`). Lihat Bahagian 4.
- [ ] **Port 22, 80, 443** pelayan boleh dicapai dari internet.
- [ ] **Akses ke Supabase cloud** (supabase.com, projek "PWA MARA") untuk ambil data.
- [ ] **Akses ke Vercel** (projek `pwa-mara`) untuk tukar tetapan app.
- [ ] Komputer riba dengan internet.
- [ ] 1 hingga 2 jam masa tanpa gangguan.

---

## 3. Dapatkan pelayan

### Pilihan A: Sewa VPS (paling mudah)

1. Daftar akaun di mana-mana penyedia VPS (contoh: DigitalOcean, AWS Lightsail, Vultr, atau penyedia tempatan Malaysia). Jika data mesti kekal di Malaysia, pilih penyedia yang ada pusat data di Malaysia.
2. Cipta pelayan baru ("Droplet" / "Instance") dengan:
   - **Imej / OS:** Ubuntu 24.04 LTS
   - **Saiz:** 4 GB RAM / 2 CPU / 80 GB SSD (atau lebih)
   - **Lokasi:** Malaysia atau Singapura (dekat dengan pengguna)
   - **Pengesahan:** pilih **SSH key** jika tahu caranya; jika tidak, pilih **kata laluan** (guna kata laluan panjang dan kuat).
3. Selepas siap, salin **alamat IP awam** yang dipaparkan.

### Pilihan B: Pelayan dalam pejabat MARA

Minta unit IT MARA sediakan mesin (fizikal atau maya) Ubuntu 24.04 dengan spesifikasi di atas, **dan**:

- **IP awam** atau *port forwarding* dari router/firewall pejabat: port **80** dan **443** ke pelayan ini (port 22 untuk SSH boleh dihadkan kepada rangkaian dalaman sahaja).
- Pelayan hidup 24 jam, ada UPS (bekalan elektrik sandaran).

> **Kenapa perlu dibuka ke internet?** App PWA berjalan di telefon staf dan di Vercel, bukan dalam rangkaian pejabat. Telefon staf perlu boleh sampai ke pelayan ini melalui internet.

---

## 4. Sediakan domain (DNS)

Kita perlukan satu nama untuk pelayan Supabase, contoh **`api.mara-pp.my`** (gunakan domain yang MARA miliki).

Di panel pengurusan domain (tempat domain didaftarkan, atau unit IT yang urus DNS), tambah satu rekod:

| Jenis | Nama | Nilai | TTL |
|---|---|---|---|
| `A` | `api` | *IP awam pelayan*, contoh `203.0.113.10` | 300 (atau lalai) |

Tunggu 5 hingga 30 minit. Untuk semak, buka PowerShell/Terminal di komputer anda dan taip:

```sh
nslookup api.mara-pp.my
```

Jika jawapan menunjukkan IP pelayan anda, DNS sudah siap.

---

## 5. Masuk ke pelayan (SSH)

Buka **PowerShell** (Windows: tekan butang Windows, taip `PowerShell`, Enter) atau **Terminal** (Mac). Taip:

```sh
ssh root@203.0.113.10
```

(Gantikan dengan IP pelayan anda. Sesetengah penyedia guna nama pengguna `ubuntu` dan bukan `root`: `ssh ubuntu@203.0.113.10`.)

- Kali pertama, ia akan tanya `Are you sure you want to continue connecting?` → taip `yes` dan Enter.
- Masukkan kata laluan pelayan. **Semasa menaip kata laluan, tiada apa-apa dipaparkan di skrin**; itu normal. Taip dan tekan Enter.
- Jika berjaya, anda akan nampak sesuatu seperti `root@nama-pelayan:~#`. Kini setiap arahan yang anda taip berjalan **di pelayan**, bukan di komputer anda.

> **Tip:** untuk tampal (paste) arahan dalam PowerShell, klik kanan. Dalam Terminal Mac, tekan Cmd+V.
> Untuk keluar dari pelayan, taip `exit`.

---

## 6. Pasang Supabase (satu arahan)

Semua arahan di bawah ditaip **di pelayan** (selepas Bahagian 5).

### 6.1 Ambil skrip

```sh
sudo apt-get update && sudo apt-get install -y git
git clone https://github.com/Syahmiaizad94/PWA-MARA.git ~/pwa-mara
cd ~/pwa-mara/docs/self-host
```

- Baris 1: pasang `git` (alat untuk muat turun kod).
- Baris 2: muat turun kod app MARA (termasuk panduan dan skrip ini) ke folder `~/pwa-mara`.
- Baris 3: masuk ke folder skrip.

### 6.2 Jalankan skrip pemasangan

```sh
sudo bash pasang-supabase.sh --domain api.mara-pp.my
```

(Gantikan `api.mara-pp.my` dengan domain anda dari Bahagian 4.)

Skrip akan tunjuk ringkasan dan tanya `Teruskan? (y/n)` → taip `y`. Kemudian ia akan berjalan sendiri selama **5 hingga 15 minit**. Inilah yang ia buat:

| Langkah | Apa berlaku | Kenapa |
|---|---|---|
| 1/8 | Kemas kini Ubuntu, pasang alat asas, hidupkan kemas kini keselamatan automatik | Pelayan selamat dan lengkap |
| 2/8 | Hidupkan firewall: hanya port 22 (SSH), 80, 443 dibuka | Halang capaian lain dari internet |
| 3/8 | Jalankan **skrip rasmi Supabase** (`setup.sh`): pasang Docker, ambil fail Supabase versi stabil terkini, **jana semua kata laluan dan kunci secara rawak** | Tiada kata laluan lalai yang mudah diteka |
| 4/8 | Tetapkan URL dalam `.env`, **tutup pendaftaran awam**, kunci Postgres supaya hanya boleh dicapai dari dalam pelayan | App MARA tidak guna pendaftaran terbuka; pangkalan data tidak terdedah |
| 5/8 | Hidupkan **Caddy**, yang ambil sijil HTTPS percuma (Let's Encrypt) secara automatik dan memperbaharuinya sendiri | HTTPS wajib untuk app |
| 6/8 | Mulakan semua perkhidmatan Supabase dan semak ia sihat | |
| 7/8 | Pasang Supabase CLI dan `psql` | Alat untuk pindah data dan backup |
| 8/8 | Jadualkan **backup setiap malam 2:30 pagi** | Lihat Bahagian 9 |

Di hujung, skrip akan paparkan:

```
Dashboard (Studio) : https://api.mara-pp.my
   Nama pengguna   : supabase
   Kata laluan     : ........
VITE_SUPABASE_URL             = https://api.mara-pp.my
VITE_SUPABASE_PUBLISHABLE_KEY = sb_publishable_........
```

**Salin maklumat ini** ke tempat selamat. Anda boleh lihat semula bila-bila masa:

```sh
cd /opt/supabase-mara && sudo sh run.sh secrets
```

### 6.3 Simpan fail rahsia (.env)

Semua kata laluan dan kunci ada dalam `/opt/supabase-mara/.env`. Jika fail ini hilang **dan** pelayan rosak, pemulihan jadi sukar. Salin ke komputer anda (taip di **komputer anda**, bukan di pelayan):

```sh
scp root@203.0.113.10:/opt/supabase-mara/.env ./supabase-mara.env
```

Simpan fail itu dalam folder yang dikunci / pemacu USB yang disimpan selamat. **Jangan** hantar melalui WhatsApp atau e-mel.

### 6.4 Uji

Buka pelayar dan pergi ke `https://api.mara-pp.my` → masukkan nama pengguna & kata laluan Studio. Anda patut nampak papan pemuka Supabase (masih kosong).

> **Mod cuba-cuba (tanpa domain):** `sudo bash pasang-supabase.sh --ujian` pasang Supabase di `http://IP-PELAYAN:8000` tanpa HTTPS dan tanpa firewall. Sesuai untuk belajar pada pelayan ujian. **Jangan** guna untuk data sebenar, dan app di Vercel tidak boleh bersambung dengannya.

---

## 7. Pindah data dari Supabase cloud & tukar app

> **Pilih masa yang tenang** (contoh: malam / hujung minggu). Sebarang data yang dimasukkan ke app **selepas** eksport dan **sebelum** app ditukar tidak akan ikut. Maklumkan pengguna supaya tidak guna app selama ~30 minit.

### 7.1 Kumpul 2 maklumat dari supabase.com

1. **Connection string pangkalan data**
   - Log masuk supabase.com → buka projek **PWA MARA** → klik butang **Connect** (atas).
   - Pilih **Session pooler** → salin URL yang bermula `postgresql://postgres.mretevxzhrgazwppmuju:[YOUR-PASSWORD]@...pooler.supabase.com:5432/postgres`
   - Gantikan `[YOUR-PASSWORD]` dengan kata laluan pangkalan data. Jika terlupa: **Project Settings → Database → Reset database password** (ini tidak menjejaskan app, kerana app tidak guna kata laluan ini).
2. **Secret key**
   - **Project Settings → API Keys** → salin **Secret key** (bermula `sb_secret_...`), atau tab *Legacy* → `service_role`.

### 7.2 Jalankan skrip pindah data (di pelayan)

```sh
cd ~/pwa-mara/docs/self-host
sudo bash pindah-data.sh
```

Skrip akan minta connection string dan secret key (taipan **tidak dipaparkan**, tampal dan tekan Enter). Ia akan:

1. **Eksport** data cloud kepada 3 fail (`roles.sql`, `schema.sql`, `data.sql`) dengan Supabase CLI, iaitu cara rasmi Supabase. Data cloud **hanya dibaca, tidak diubah**.
2. **Import** ke pelayan sendiri dalam **satu transaksi**: jika ada ralat, tiada apa-apa berubah dan anda boleh cuba lagi.
3. **Paparkan bilangan rekod** (akaun, profil, staf, KPI, fail). Bandingkan dengan Table Editor di supabase.com.
4. **Salin fail Storage** (gambar / PDF bukti) dari cloud ke pelayan sendiri.

**Apa yang ikut:** semua jadual, RLS (peraturan keselamatan), fungsi (contoh `activate_staff`), akaun pengguna **dengan kata laluan yang sama**, fail bukti.
**Apa yang tidak ikut:** sesi log masuk. **Semua pengguna perlu log masuk semula sekali** (kata laluan sama).

### 7.3 Tukar app supaya guna pelayan sendiri (Vercel)

App membaca 2 tetapan sahaja (lihat `src/lib/supabase.js`):

| Nama | Nilai baru |
|---|---|
| `VITE_SUPABASE_URL` | `https://api.mara-pp.my` (domain anda) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` dari skrip pemasangan (`sudo sh run.sh secrets`) |

Langkah:

1. Log masuk **vercel.com** → projek **pwa-mara** → **Settings** → **Environment Variables**.
2. Klik pada `VITE_SUPABASE_URL` → **Edit** → tampal nilai baru → **Save**. Ulang untuk `VITE_SUPABASE_PUBLISHABLE_KEY`. Pastikan kedua-duanya untuk **Production** (dan Preview jika mahu).
3. Pergi ke tab **Deployments** → pada deployment teratas klik **⋯** → **Redeploy**. (Wajib: tetapan `VITE_` hanya dibaca semasa app dibina.)
4. Tunggu status **Ready**, kemudian buka https://pwa-mara.vercel.app.

Jika ada pembangun yang jalankan app di komputer sendiri, kemas kini juga fail `.env` mereka dengan dua nilai yang sama.

---

## 8. Semakan selepas pindah

- [ ] Buka app → log masuk dengan akaun Pengarah / Ketua Unit / PIC → dashboard KPI keluar dengan data betul.
- [ ] Log masuk staf (no. IC) berfungsi.
- [ ] PIC boleh tambah / buang staf.
- [ ] Hantar pencapaian dengan fail bukti → fail boleh dibuka semula.
- [ ] Borang kursus usahawan boleh dihantar.
- [ ] Studio (`https://api.mara-pp.my`) → **Table Editor** → data baru muncul di sini (bukan di supabase.com).
- [ ] Esok pagi: semak backup pertama berjaya: `sudo tail /var/log/backup-mara.log`

**Pelan undur (rollback):** jika ada masalah besar, tukar semula dua tetapan Vercel kepada nilai lama (cloud) dan Redeploy. Projek cloud tidak diubah oleh pemindahan ini. **Jangan padam projek Supabase cloud** sekurang-kurangnya 1 bulan selepas pindah. (Nota: data yang dimasukkan semasa guna pelayan sendiri tidak akan ada di cloud.)

---

## 9. Backup & pulih

### Backup automatik

Setiap malam jam 2:30 pagi, pelayan simpan satu folder dalam `/opt/backup-mara/` (contoh `/opt/backup-mara/20270115-0230/`) yang mengandungi:

| Fail | Isi |
|---|---|
| `roles.sql`, `schema.sql`, `data.sql` | Pangkalan data (format rasmi Supabase) |
| `penuh.dump` | Salinan penuh tambahan (pg_dump) |
| `storage.tar.gz` | Semua fail yang dimuat naik |
| `env.salinan` | Salinan `.env` (kata laluan & kunci) |

Backup lebih lama dari **14 hari** dipadam sendiri.

Arahan berguna:

```sh
sudo bash /opt/supabase-mara/backup-mara.sh   # buat backup sekarang
ls /opt/backup-mara                           # senarai backup
sudo tail -20 /var/log/backup-mara.log        # lihat log backup
```

### Simpan salinan di luar pelayan (penting!)

Backup dalam pelayan yang sama tidak membantu jika pelayan itu sendiri rosak atau hilang. Sekurang-kurangnya **seminggu sekali**, salin ke komputer / storan lain (taip di **komputer anda**):

```sh
scp -r root@203.0.113.10:/opt/backup-mara ./backup-mara
```

(Unit IT boleh automasikan ini ke storan MARA, contoh NAS atau storan objek, menggunakan `rsync` atau `rclone`.)

### Pulihkan dari backup

Untuk pelayan baru (atau jika pangkalan data rosak):

```sh
# 1. (Hanya jika pelayan sedia ada rosak) Kosongkan Supabase. AWAS: padam semua data semasa!
cd /opt/supabase-mara && sudo sh reset.sh

# 2. Pasang semula (pada pelayan baru: ikut Bahagian 5 dan 6 dahulu)
cd ~/pwa-mara/docs/self-host
sudo bash pasang-supabase.sh --domain api.mara-pp.my

# 3. Pulihkan dari folder backup pilihan
sudo bash pulih-backup.sh /opt/backup-mara/20270115-0230
```

Jika kunci baru dijana (pelayan baru), kemas kini Vercel seperti Bahagian 7.3. Pengguna log masuk semula dengan kata laluan sama.

> Aliran backup → reset → pasang → pulih ini telah diuji: akaun boleh log masuk dengan kata laluan lama, data dan fail kembali.

---

## 10. Penjagaan rutin

| Bila | Apa | Arahan |
|---|---|---|
| Setiap minggu | Semak semua perkhidmatan sihat | `cd /opt/supabase-mara && sudo docker compose ps` (semua patut `healthy`) |
| Setiap minggu | Semak ruang cakera (jangan lebih 80%) | `df -h /` |
| Setiap minggu | Salin backup keluar pelayan | Lihat Bahagian 9 |
| Setiap bulan | Kemas kini Supabase (versi baru keluar ~sebulan sekali) | Lihat di bawah |
| Automatik | Kemas kini keselamatan Ubuntu | Sudah dihidupkan oleh skrip |

**Kemas kini Supabase** (buat backup dahulu!):

```sh
sudo bash /opt/supabase-mara/backup-mara.sh
cd /opt/supabase-mara
sudo sh update.sh
sudo sh run.sh start
```

`update.sh` ialah skrip rasmi Supabase. Baca nota perubahan dahulu: https://github.com/supabase/supabase/blob/master/docker/CHANGELOG.md

**Arahan harian berguna** (dalam `/opt/supabase-mara`):

```sh
sudo sh run.sh status          # status perkhidmatan
sudo sh run.sh logs auth       # lihat log (auth / rest / storage / db / caddy)
sudo sh run.sh restart         # mula semula semua
sudo sh run.sh secrets         # papar kata laluan & kunci
```

---

## 11. Masalah biasa

**`https://api.mara-pp.my` tidak boleh dibuka / sijil HTTPS gagal**
- Semak DNS: `nslookup api.mara-pp.my` mesti beri IP pelayan.
- Semak port 80 & 443 dibuka (firewall penyedia VPS / router pejabat juga).
- Lihat log: `sudo docker logs supabase-caddy`
- Let's Encrypt ada had cubaan; jika terlalu banyak gagal, tunggu 1 jam.

**Perkhidmatan tidak `healthy`**
- `cd /opt/supabase-mara && sudo docker compose ps` untuk lihat yang mana.
- `sudo sh run.sh logs <nama>` untuk lihat sebab.
- RAM tidak cukup? `free -h`. Supabase perlukan 4 GB atau lebih.

**App: "Failed to fetch" atau tidak boleh log masuk selepas tukar**
- Pastikan Vercel sudah **Redeploy** selepas tukar tetapan.
- Pastikan `VITE_SUPABASE_URL` bermula `https://` dan tiada `/` di hujung.
- Pastikan kunci ialah **publishable** (`sb_publishable_...`), **bukan** secret.

**`pindah-data.sh`: import gagal**
- Tiada data yang berubah (transaksi dibatalkan). Simpan fail `import.log` yang disebut dalam mesej dan hantar kepada pembangun.
- Ralat sambungan ke cloud: semak connection string (Session pooler, kata laluan betul, tiada `[YOUR-PASSWORD]`).

**Ulang pindah data dari awal**
```sh
cd /opt/supabase-mara && sudo sh reset.sh      # AWAS: padam semua data di pelayan sendiri
cd ~/pwa-mara/docs/self-host
sudo bash pasang-supabase.sh --domain api.mara-pp.my
sudo bash pindah-data.sh
```
(Selepas `reset.sh`, kunci baru dijana: kemas kini Vercel semula.)

**Terkunci keluar dari SSH**
- Gunakan "Console" / "Recovery console" dalam panel penyedia VPS. Skrip sentiasa buka port SSH sebelum hidupkan firewall, jadi ini jarang berlaku.

**Nota keselamatan teknikal (untuk unit IT)**
- Docker memintas `ufw` untuk port yang diterbitkan. Sebab itu skrip: (a) guna `docker-compose.caddy.yml` rasmi yang buang port 8000 dari hos, dan (b) tambah `docker-compose.mara.yml` yang ikat port Postgres/Supavisor (5432, 6543) kepada `127.0.0.1` sahaja. Semak dengan `sudo docker compose ps`: hanya Caddy patut ada `0.0.0.0:80/443`.
- Studio dilindungi *basic auth* (`DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` dalam `.env`). Pertimbangkan hadkan Studio kepada IP pejabat sahaja dalam `volumes/proxy/caddy/Caddyfile`.
- `DISABLE_SIGNUP=true`: akaun hanya dicipta melalui fungsi app (`activate_staff`) atau Studio.

---

## 12. Fail dalam folder ini & rujukan rasmi

| Fail | Guna |
|---|---|
| `pasang-supabase.sh` | Pasang semua (Bahagian 6) |
| `pindah-data.sh` | Pindah data dari Supabase cloud (Bahagian 7) |
| `salin-storage.mjs` | Dipanggil oleh `pindah-data.sh` untuk salin fail Storage |
| `backup-mara.sh` | Backup harian (dipasang automatik ke `/opt/supabase-mara/`) |
| `pulih-backup.sh` | Pulihkan dari backup (Bahagian 9) |

Lokasi di pelayan:

| Laluan | Isi |
|---|---|
| `/opt/supabase-mara/` | Supabase (fail konfigurasi, `.env`, data) |
| `/opt/supabase-mara/volumes/db/data` | Data Postgres |
| `/opt/supabase-mara/volumes/storage` | Fail yang dimuat naik |
| `/opt/backup-mara/` | Backup harian |

Dokumentasi rasmi Supabase (sumber panduan ini, disemak Disember 2026, Supabase self-hosted v0.8.6, Postgres 17):

- Self-Hosting with Docker: https://supabase.com/docs/guides/self-hosting/docker
- Reverse proxy & HTTPS: https://supabase.com/docs/guides/self-hosting/self-hosted-proxy-https
- Restore a Platform Project to Self-Hosted: https://supabase.com/docs/guides/self-hosting/restore-from-platform
- Kemas kini: https://supabase.com/docs/guides/self-hosting/updating
