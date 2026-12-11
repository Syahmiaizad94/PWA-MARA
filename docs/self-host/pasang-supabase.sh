#!/usr/bin/env bash
# =====================================================================
#  Pasang Supabase sendiri (self-host) untuk Dashboard MARA Pulau Pinang
# =====================================================================
#  Jalankan pada pelayan Ubuntu yang BARU (22.04 atau 24.04):
#
#     sudo bash pasang-supabase.sh --domain api.contoh.gov.my
#
#  Pilihan:
#     --domain  <nama>   Nama domain untuk Supabase (mesti sudah dihalakan
#                        ke IP pelayan ini). Contoh: api.mara-pp.my
#     --app-url <url>    Alamat app PWA. Lalai: https://pwa-mara.vercel.app
#     --ujian            Mod cuba-cuba TANPA domain/HTTPS (http://IP:8000).
#                        Jangan guna mod ini untuk data sebenar.
#     -y                 Jangan tanya soalan (guna nilai yang diberi/lalai)
#
#  Apa skrip ini buat (ikut urutan):
#    1. Kemas kini Ubuntu & pasang alat asas
#    2. Hidupkan firewall (hanya port 22, 80, 443 dibuka)
#    3. Muat turun & jalankan skrip pemasangan RASMI Supabase (setup.sh)
#       -> pasang Docker, ambil fail konfigurasi, jana semua kata laluan/kunci
#    4. Tetapkan URL, matikan pendaftaran awam, kunci port Postgres
#    5. Hidupkan Caddy (HTTPS percuma, sijil Let's Encrypt automatik)
#    6. Mulakan Supabase & semak ia hidup
#    7. Pasang Supabase CLI + psql (untuk pindah data & backup)
#    8. Pasang backup automatik setiap malam (2:30 pagi)
# =====================================================================
set -euo pipefail

PROJECT_PARENT="/opt"
PROJECT_NAME="supabase-mara"
PROJECT_DIR="$PROJECT_PARENT/$PROJECT_NAME"
SETUP_URL="https://raw.githubusercontent.com/supabase/supabase/master/docker/setup.sh"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

DOMAIN=""
APP_URL="https://pwa-mara.vercel.app"
UJIAN=0
YES=0

langkah() { printf '\n\033[1;34m=== %s ===\033[0m\n' "$*"; }
ok()      { printf '\033[1;32m[OK]\033[0m %s\n' "$*"; }
amaran()  { printf '\033[1;33m[AMARAN]\033[0m %s\n' "$*" >&2; }
gagal()   { printf '\033[1;31m[GAGAL]\033[0m %s\n' "$*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --domain)  DOMAIN="${2:-}"; shift 2 ;;
    --app-url) APP_URL="${2:-}"; shift 2 ;;
    --ujian)   UJIAN=1; shift ;;
    -y|--yes)  YES=1; shift ;;
    -h|--help) sed -n 2,30p "$0"; exit 0 ;;
    *) gagal "Pilihan tidak dikenali: $1 (guna --help)" ;;
  esac
done

# ---------- Semakan awal ----------
[ "$(id -u)" = "0" ] || gagal "Sila jalankan dengan sudo:  sudo bash $0 --domain <domain>"
. /etc/os-release
[ "${ID:-}" = "ubuntu" ] || amaran "Skrip ini diuji untuk Ubuntu. OS anda: ${PRETTY_NAME:-tidak diketahui}"

if [ "$UJIAN" = "0" ] && [ -z "$DOMAIN" ]; then
  if [ "$YES" = "1" ]; then gagal "Beri --domain <nama>, atau --ujian untuk cuba tanpa domain."; fi
  read -r -p "Masukkan domain untuk Supabase (contoh api.mara-pp.my): " DOMAIN
  [ -n "$DOMAIN" ] || gagal "Domain diperlukan. Guna --ujian untuk cuba tanpa domain."
fi
DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN#http://}"; DOMAIN="${DOMAIN%%/*}"
APP_URL="${APP_URL%/}"

MEM_MB=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
[ "$MEM_MB" -ge 3500 ] || amaran "RAM pelayan cuma ${MEM_MB} MB. Supabase perlukan sekurang-kurangnya 4 GB."
DISK_GB=$(df -BG --output=avail / | tail -1 | tr -dc '0-9')
[ "$DISK_GB" -ge 30 ] || amaran "Ruang cakera kosong cuma ${DISK_GB} GB. Disyorkan 40 GB atau lebih."

if [ "$UJIAN" = "1" ]; then
  PUBLIC_URL="http://$(hostname -I | awk '{print $1}'):8000"
else
  PUBLIC_URL="https://$DOMAIN"
fi

echo
echo "Ringkasan:"
echo "  Folder Supabase : $PROJECT_DIR"
echo "  URL Supabase    : $PUBLIC_URL"
echo "  URL app PWA     : $APP_URL"
[ "$UJIAN" = "1" ] && echo "  Mod             : UJIAN (tiada HTTPS, jangan guna untuk data sebenar)"
if [ "$YES" = "0" ]; then
  read -r -p "Teruskan? (y/n) " jawab
  case "$jawab" in y|Y|ya|Ya) ;; *) gagal "Dibatalkan." ;; esac
fi

# ---------- 1. Pakej asas ----------
langkah "1/8 Kemas kini Ubuntu & pasang alat asas"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y curl git jq openssl ca-certificates ufw postgresql-client cron unattended-upgrades
ok "Pakej asas dipasang (termasuk kemas kini keselamatan automatik)"

# ---------- 2. Firewall ----------
langkah "2/8 Firewall"
if [ "$UJIAN" = "1" ]; then
  amaran "Mod ujian: firewall tidak diubah."
else
  ufw allow OpenSSH      # SSH (port 22) - WAJIB supaya anda tidak terkunci keluar
  ufw allow 80/tcp       # HTTP (untuk dapatkan sijil HTTPS)
  ufw allow 443/tcp      # HTTPS
  ufw allow 443/udp      # HTTP/3
  ufw --force enable
  ok "Firewall hidup: hanya port 22, 80 dan 443 dibuka"
fi

# ---------- 3. Supabase rasmi ----------
langkah "3/8 Pasang Docker + Supabase (skrip rasmi Supabase)"
if [ -f "$PROJECT_DIR/.env" ] && grep -q '^SUPABASE_PUBLISHABLE_KEY=.' "$PROJECT_DIR/.env"; then
  ok "Supabase sudah ada di $PROJECT_DIR - langkah ini dilangkau (kata laluan sedia ada dikekalkan)"
elif [ -f "$PROJECT_DIR/docker-compose.yml" ]; then
  # Folder ada tetapi .env masih kosong (contoh: selepas reset.sh) -> jana kunci baru
  cd "$PROJECT_DIR"
  [ -f .env ] || cp .env.example .env
  sh utils/generate-keys.sh --update-env >/dev/null
  sh utils/add-new-auth-keys.sh --update-env >/dev/null
  rm -f .env.old
  ok "Kata laluan & kunci baru dijana untuk $PROJECT_DIR"
else
  curl -fsSL "$SETUP_URL" -o /tmp/supabase-setup.sh
  ( cd "$PROJECT_PARENT" && sh /tmp/supabase-setup.sh -y --project-dir "$PROJECT_NAME" )
  ok "Supabase dipasang di $PROJECT_DIR, semua kata laluan & kunci dijana secara rawak"
fi
cd "$PROJECT_DIR"
chmod 600 .env

# ---------- 4. Konfigurasi ----------
langkah "4/8 Tetapkan URL & keselamatan dalam .env"
set_env() {  # set_env NAMA NILAI
  local k="$1" v="$2"
  if grep -q "^${k}=" .env; then
    sed -i "s|^${k}=.*$|${k}=${v}|" .env
  else
    printf '%s=%s\n' "$k" "$v" >> .env
  fi
}
set_env SUPABASE_PUBLIC_URL "$PUBLIC_URL"
set_env API_EXTERNAL_URL "$PUBLIC_URL/auth/v1"
set_env SITE_URL "$APP_URL"
set_env ADDITIONAL_REDIRECT_URLS "$APP_URL/**"
[ "$UJIAN" = "0" ] && set_env PROXY_DOMAIN "$DOMAIN"
set_env POOLER_TENANT_ID "mara"
# App MARA tidak guna pendaftaran awam (staf diaktifkan melalui senarai PIC),
# jadi tutup pendaftaran terbuka supaya orang luar tidak boleh cipta akaun.
set_env DISABLE_SIGNUP "true"

# Postgres hanya boleh dicapai dari dalam pelayan ini (bukan dari internet).
cat > docker-compose.mara.yml <<'YAML'
# Tetapan tambahan MARA: port Postgres (5432/6543) hanya dibuka pada
# 127.0.0.1, jadi pangkalan data TIDAK boleh dicapai terus dari internet.
services:
  supavisor:
    ports: !override
      - "127.0.0.1:${POSTGRES_PORT}:5432"
      - "127.0.0.1:${POOLER_PROXY_PORT_TRANSACTION}:6543"
YAML
sh run.sh config add mara >/dev/null
ok ".env dikemas kini, pendaftaran awam ditutup, Postgres dikunci ke 127.0.0.1"

# ---------- 5. HTTPS ----------
langkah "5/8 HTTPS (Caddy)"
if [ "$UJIAN" = "1" ]; then
  amaran "Mod ujian: tiada HTTPS. Supabase di $PUBLIC_URL"
else
  sh run.sh config add caddy >/dev/null
  RESOLVED=$(getent ahostsv4 "$DOMAIN" | awk 'NR==1{print $1}' || true)
  MYIP=$(curl -fsS --max-time 5 https://api.ipify.org || true)
  if [ -z "$RESOLVED" ]; then
    amaran "Domain $DOMAIN belum dihalakan ke mana-mana IP. Sijil HTTPS akan gagal sehingga rekod DNS 'A' dibuat."
  elif [ -n "$MYIP" ] && [ "$RESOLVED" != "$MYIP" ]; then
    amaran "Domain $DOMAIN menghala ke $RESOLVED, tetapi IP awam pelayan ini $MYIP. Semak rekod DNS."
  else
    ok "DNS betul: $DOMAIN -> $RESOLVED"
  fi
  ok "Caddy dihidupkan - sijil HTTPS akan diambil automatik"
fi

# ---------- 6. Mula ----------
langkah "6/8 Mulakan Supabase (mungkin ambil 2-5 minit kali pertama)"
sh run.sh start
docker compose ps --format 'table {{.Name}}\t{{.Status}}'
if [ "$UJIAN" = "0" ]; then
  sleep 5
  CODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://$DOMAIN/auth/v1/" || true)
  if [ "$CODE" = "401" ]; then ok "HTTPS berfungsi: https://$DOMAIN"
  else amaran "https://$DOMAIN/auth/v1/ beri kod '$CODE' (sepatutnya 401). Lihat bahagian 'Masalah biasa' dalam panduan. Log: docker logs supabase-caddy"
  fi
fi

# ---------- 7. Alat pindah data & backup ----------
langkah "7/8 Pasang Supabase CLI (untuk pindah data & backup)"
if ! command -v supabase >/dev/null 2>&1; then
  case "$(uname -m)" in x86_64) ARCH=amd64 ;; aarch64|arm64) ARCH=arm64 ;; *) gagal "Seni bina CPU tidak disokong: $(uname -m)" ;; esac
  curl -fsSL "https://github.com/supabase/cli/releases/latest/download/supabase_linux_${ARCH}.tar.gz" | tar -xz -C /usr/local/bin supabase
fi
ok "$(supabase --version 2>/dev/null | head -1 | sed 's/^/Supabase CLI /')"

# ---------- 8. Backup ----------
langkah "8/8 Backup automatik setiap malam"
if [ -f "$SCRIPT_DIR/backup-mara.sh" ]; then
  install -m 700 "$SCRIPT_DIR/backup-mara.sh" "$PROJECT_DIR/backup-mara.sh"
  echo "30 2 * * * root bash $PROJECT_DIR/backup-mara.sh >> /var/log/backup-mara.log 2>&1" > /etc/cron.d/backup-mara
  chmod 644 /etc/cron.d/backup-mara
  ok "Backup dijadualkan 2:30 pagi setiap hari -> /opt/backup-mara (log: /var/log/backup-mara.log)"
else
  amaran "backup-mara.sh tidak dijumpai di sebelah skrip ini. Backup automatik BELUM dipasang."
fi

PUB=$(grep '^SUPABASE_PUBLISHABLE_KEY=' .env | cut -d= -f2-)
DU=$(grep '^DASHBOARD_USERNAME=' .env | cut -d= -f2-)
DP=$(grep '^DASHBOARD_PASSWORD=' .env | cut -d= -f2-)
cat <<INFO

=====================================================================
  SIAP! Supabase MARA sedang berjalan.
=====================================================================
  Dashboard (Studio) : $PUBLIC_URL
     Nama pengguna   : $DU
     Kata laluan     : $DP

  Untuk app PWA (Vercel -> Settings -> Environment Variables):
     VITE_SUPABASE_URL             = $PUBLIC_URL
     VITE_SUPABASE_PUBLISHABLE_KEY = $PUB

  Semua kata laluan & kunci ada dalam: $PROJECT_DIR/.env
  SALIN fail .env ini ke tempat selamat (contoh: pemacu USB yang dikunci).
  Jika fail ini hilang, data backup tidak boleh dipulihkan dengan mudah.

  Langkah seterusnya: pindah data dari Supabase cloud
     sudo bash $SCRIPT_DIR/pindah-data.sh
=====================================================================
INFO
