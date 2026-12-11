#!/usr/bin/env bash
# =====================================================================
#  Backup harian Supabase MARA (dipasang oleh pasang-supabase.sh,
#  dijalankan oleh cron setiap hari 2:30 pagi).
#
#  Jalankan sendiri bila-bila masa:  sudo bash /opt/supabase-mara/backup-mara.sh
#
#  Setiap backup ialah satu folder dalam /opt/backup-mara/ yang ada:
#    roles.sql, schema.sql, data.sql  -> pangkalan data (format rasmi Supabase,
#                                        dipulihkan dengan cara sama seperti
#                                        pindah data, lihat panduan Bahagian 9)
#    penuh.dump                       -> salinan penuh tambahan (pg_dump)
#    storage.tar.gz                   -> semua fail yang dimuat naik
#    env.salinan                      -> kata laluan & kunci (.env)
#  Backup lebih lama daripada SIMPAN_HARI dipadam automatik.
# =====================================================================
set -euo pipefail

PROJECT_DIR="/opt/supabase-mara"
BACKUP_ROOT="/opt/backup-mara"
SIMPAN_HARI="${SIMPAN_HARI:-14}"
DEST="$BACKUP_ROOT/$(date +%Y%m%d-%H%M)"

envval() { grep "^$1=" "$PROJECT_DIR/.env" | head -1 | cut -d= -f2-; }
DB_URL="postgresql://postgres.$(envval POOLER_TENANT_ID):$(envval POSTGRES_PASSWORD)@127.0.0.1:$(envval POSTGRES_PORT)/postgres"
export PATH="/usr/local/bin:$PATH"

umask 077
mkdir -p "$DEST"
echo "[$(date '+%F %T')] Backup bermula -> $DEST"

supabase db dump --db-url "$DB_URL" -f "$DEST/roles.sql" --role-only
supabase db dump --db-url "$DB_URL" -f "$DEST/schema.sql"
supabase db dump --db-url "$DB_URL" -f "$DEST/data.sql" --use-copy --data-only
docker exec supabase-db pg_dump -U supabase_admin -d postgres -Fc > "$DEST/penuh.dump"
tar -C "$PROJECT_DIR/volumes" -czf "$DEST/storage.tar.gz" storage
cp "$PROJECT_DIR/.env" "$DEST/env.salinan"

# Semak backup tidak kosong
for f in schema.sql data.sql penuh.dump; do
  [ -s "$DEST/$f" ] || { echo "[GAGAL] $f kosong!"; exit 1; }
done

find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -type d -mtime +"$SIMPAN_HARI" -exec rm -rf {} +
echo "[$(date '+%F %T')] Backup siap: $(du -sh "$DEST" | cut -f1). Ruang cakera kosong: $(df -h / | awk 'NR==2{print $4}')"
