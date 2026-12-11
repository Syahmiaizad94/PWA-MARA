#!/usr/bin/env bash
# =====================================================================
#  Pindah data dari Supabase cloud -> Supabase sendiri (self-host)
# =====================================================================
#  Jalankan pada pelayan SELEPAS pasang-supabase.sh berjaya:
#
#     sudo bash pindah-data.sh
#
#  Skrip akan tanya 2 perkara (taipan anda tidak dipaparkan di skrin):
#    1. "Connection string" pangkalan data Supabase cloud
#       (Supabase Dashboard -> butang Connect -> Session pooler)
#    2. "Secret key" Supabase cloud (untuk salin fail bukti/gambar)
#       (Supabase Dashboard -> Project Settings -> API Keys)
#
#  Apa skrip ini buat:
#    1. Eksport data cloud kepada 3 fail SQL (roles, schema, data)
#       menggunakan Supabase CLI (cara rasmi Supabase)
#    2. Import ke dalam Supabase sendiri dalam SATU transaksi
#       (jika ada ralat, tiada apa-apa yang berubah - selamat cuba semula)
#    3. Semak bilangan rekod
#    4. Salin semua fail Storage (bucket "bukti") ke pelayan sendiri
#
#  Data cloud TIDAK diubah atau dipadam. Ia hanya dibaca.
# =====================================================================
set -euo pipefail

PROJECT_DIR="/opt/supabase-mara"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK="$PROJECT_DIR/pindahan/$(date +%Y%m%d-%H%M%S)"

langkah() { printf '\n\033[1;34m=== %s ===\033[0m\n' "$*"; }
ok()      { printf '\033[1;32m[OK]\033[0m %s\n' "$*"; }
amaran()  { printf '\033[1;33m[AMARAN]\033[0m %s\n' "$*" >&2; }
gagal()   { printf '\033[1;31m[GAGAL]\033[0m %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = "0" ] || gagal "Sila jalankan dengan sudo:  sudo bash $0"
[ -f "$PROJECT_DIR/.env" ] || gagal "Supabase belum dipasang di $PROJECT_DIR. Jalankan pasang-supabase.sh dahulu."
command -v supabase >/dev/null || gagal "Supabase CLI tiada. Jalankan pasang-supabase.sh semula."
command -v psql >/dev/null || gagal "psql tiada. Jalankan: sudo apt-get install -y postgresql-client"

envval() { grep "^$1=" "$PROJECT_DIR/.env" | head -1 | cut -d= -f2-; }
PG_PASS=$(envval POSTGRES_PASSWORD)
PG_PORT=$(envval POSTGRES_PORT)
TENANT=$(envval POOLER_TENANT_ID)
NEW_URL=$(envval SUPABASE_PUBLIC_URL)
NEW_SECRET=$(envval SUPABASE_SECRET_KEY)
LOCAL_DB="postgresql://postgres.${TENANT}:${PG_PASS}@127.0.0.1:${PG_PORT:-5432}/postgres"

# Jangan import dua kali ke pangkalan data yang sudah ada data app.
if psql "$LOCAL_DB" -tAc "select to_regclass('public.profiles') is not null" 2>/dev/null | grep -q t; then
  amaran "Pangkalan data sendiri SUDAH ada jadual app (public.profiles)."
  amaran "Import kali kedua akan gagal/bertembung. Langkau ke salin fail Storage sahaja?"
  read -r -p "Langkau import pangkalan data dan salin Storage sahaja? (y/n) " j
  case "$j" in y|Y|ya|Ya) SKIP_DB=1 ;; *) gagal "Dibatalkan. Lihat panduan bahagian 'Ulang pindah data dari awal'." ;; esac
else
  SKIP_DB=0
fi

mkdir -p "$WORK"; chmod 700 "$WORK"; cd "$WORK"

if [ "$SKIP_DB" = "0" ]; then
  echo
  echo "Tampal 'connection string' Supabase cloud (Session pooler)."
  echo "Rupanya: postgresql://postgres.xxxx:[KATA-LALUAN]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
  echo "Gantikan [KATA-LALUAN] dengan kata laluan pangkalan data sebenar."
  read -r -s -p "Connection string: " CLOUD_DB; echo
  case "$CLOUD_DB" in postgres://*|postgresql://*) ;; *) gagal "Itu bukan connection string (mesti bermula postgresql://)";; esac
  case "$CLOUD_DB" in *"[YOUR-PASSWORD]"*|*"[KATA-LALUAN]"*) gagal "Anda belum gantikan [YOUR-PASSWORD] dengan kata laluan sebenar.";; esac

  langkah "1/4 Eksport dari Supabase cloud (hanya baca)"
  supabase db dump --db-url "$CLOUD_DB" -f roles.sql --role-only
  supabase db dump --db-url "$CLOUD_DB" -f schema.sql
  supabase db dump --db-url "$CLOUD_DB" -f data.sql --use-copy --data-only
  # Tetapan khas Postgres 17 yang mungkin tidak dikenali (ikut panduan rasmi Supabase)
  sed -i 's/^SET transaction_timeout/-- &/' data.sql
  # Buang blok COPY yang KOSONG (tiada data hilang). Ini elak ralat seperti
  # "permission denied for table buckets_vectors" pada jadual dalaman Supabase.
  awk '/^COPY .* FROM stdin;$/ { held = $0; next }
       held != "" { if ($0 == "\\.") { held = ""; next } print held; held = "" }
       { print }' data.sql > data.bersih.sql && mv data.bersih.sql data.sql
  ok "Fail eksport disimpan di $WORK"
  ls -lh "$WORK"

  langkah "2/4 Import ke Supabase sendiri (satu transaksi)"
  if ! psql --single-transaction --variable ON_ERROR_STOP=1 \
        --file roles.sql \
        --file schema.sql \
        --command 'SET session_replication_role = replica' \
        --file data.sql \
        --dbname "$LOCAL_DB" > import.log 2>&1; then
    tail -20 import.log >&2
    gagal "Import gagal. TIADA data yang berubah (transaksi dibatalkan). Hantar fail $WORK/import.log kepada pembangun."
  fi
  psql "$LOCAL_DB" -qc "NOTIFY pgrst, 'reload schema'" || true
  ok "Import berjaya"

  langkah "3/4 Semak bilangan rekod"
  psql "$LOCAL_DB" -c "
    select 'auth.users (akaun)'      as jadual, count(*) from auth.users
    union all select 'public.profiles',         count(*) from public.profiles
    union all select 'public.staff_directory',  count(*) from public.staff_directory
    union all select 'public.kpis',             count(*) from public.kpis
    union all select 'public.kpi_entries',      count(*) from public.kpi_entries
    union all select 'storage.objects (fail)',  count(*) from storage.objects;" || true
  echo "Bandingkan nombor di atas dengan Supabase cloud (Table Editor)."
fi

langkah "4/4 Salin fail Storage (bukti pencapaian dll.)"
echo "Tampal 'secret key' Supabase cloud (bermula sb_secret_...) atau 'service_role' key."
read -r -s -p "Secret key cloud: " OLD_SECRET; echo
read -r -p "URL Supabase cloud [https://mretevxzhrgazwppmuju.supabase.co]: " OLD_URL
OLD_URL="${OLD_URL:-https://mretevxzhrgazwppmuju.supabase.co}"

cp "$SCRIPT_DIR/salin-storage.mjs" "$WORK/"
docker run --rm --network host -v "$WORK":/kerja -w /kerja \
  -e OLD_URL="$OLD_URL" -e OLD_KEY="$OLD_SECRET" \
  -e NEW_URL="$NEW_URL" -e NEW_KEY="$NEW_SECRET" \
  node:22-alpine sh -c "npm install --silent --no-audit --no-fund @supabase/supabase-js@2 >/dev/null && node salin-storage.mjs"

cat <<INFO

=====================================================================
  PINDAH DATA SELESAI
=====================================================================
  Langkah seterusnya (lihat panduan, Bahagian 7):
   1. Tukar VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY di Vercel
   2. Redeploy app, kemudian cuba log masuk
  Nota: semua pengguna perlu LOG MASUK SEMULA sekali (kata laluan sama).
  Fail eksport (mengandungi data peribadi) ada di: $WORK
  Padam folder itu selepas anda puas hati:  sudo rm -rf $WORK
=====================================================================
INFO
