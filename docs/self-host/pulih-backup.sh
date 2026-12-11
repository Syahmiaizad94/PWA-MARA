#!/usr/bin/env bash
# =====================================================================
#  Pulihkan (restore) Supabase MARA daripada satu folder backup.
#
#     sudo bash pulih-backup.sh /opt/backup-mara/20270115-0230
#
#  Hanya untuk Supabase yang BARU/KOSONG (contoh: pelayan baru, atau
#  selepas reset). Skrip akan berhenti jika pangkalan data sudah ada data app.
# =====================================================================
set -euo pipefail
PROJECT_DIR="/opt/supabase-mara"
ok()     { printf '\033[1;32m[OK]\033[0m %s\n' "$*"; }
gagal()  { printf '\033[1;31m[GAGAL]\033[0m %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = "0" ] || gagal "Sila jalankan dengan sudo."
SRC="${1:-}"; SRC="${SRC%/}"
[ -n "$SRC" ] && [ -f "$SRC/schema.sql" ] && [ -f "$SRC/data.sql" ] \
  || gagal "Beri folder backup yang sah. Senarai backup: $(ls /opt/backup-mara 2>/dev/null | tr '\n' ' ')"

envval() { grep "^$1=" "$PROJECT_DIR/.env" | head -1 | cut -d= -f2-; }
DB="postgresql://postgres.$(envval POOLER_TENANT_ID):$(envval POSTGRES_PASSWORD)@127.0.0.1:$(envval POSTGRES_PORT)/postgres"

if psql "$DB" -tAc "select to_regclass('public.profiles') is not null" | grep -q t; then
  gagal "Pangkalan data ini sudah ada data app. Lihat panduan Bahagian 9 (reset dahulu)."
fi

TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cp "$SRC"/roles.sql "$SRC"/schema.sql "$TMP/"
sed 's/^SET transaction_timeout/-- &/' "$SRC/data.sql" | awk '
  /^COPY .* FROM stdin;$/ { held = $0; next }
  held != "" { if ($0 == "\\.") { held = ""; next } print held; held = "" }
  { print }' > "$TMP/data.sql"

psql --single-transaction --variable ON_ERROR_STOP=1 \
  --file "$TMP/roles.sql" --file "$TMP/schema.sql" \
  --command 'SET session_replication_role = replica' \
  --file "$TMP/data.sql" --dbname "$DB" > "$TMP/import.log" 2>&1 \
  || { tail -20 "$TMP/import.log" >&2; gagal "Pulih pangkalan data gagal. Tiada apa-apa berubah."; }
psql "$DB" -qc "NOTIFY pgrst, 'reload schema'" || true
ok "Pangkalan data dipulihkan"

if [ -f "$SRC/storage.tar.gz" ]; then
  tar -C "$PROJECT_DIR/volumes" -xzf "$SRC/storage.tar.gz"
  ok "Fail Storage dipulihkan"
fi
psql "$DB" -c "select (select count(*) from auth.users) as akaun, (select count(*) from public.profiles) as profil, (select count(*) from storage.objects) as fail;"
echo "Siap. Pengguna perlu log masuk semula. Jika kunci (.env) baru, kemas kini Vercel (panduan Bahagian 7)."
