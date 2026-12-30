#!/usr/bin/env bash
# С2: копия базы kz1 в бакет backups: pg_dump → шифрование открытым сертификатом (CMS, AES-256-GCM) → S3 региона.
# Закрытый ключ — только у Данила, не в облаке: кто получил бакет или машину, копию не прочтёт. Автокопии самого Managed
# PostgreSQL (7 дней, на любую минуту) идут отдельно; эта — на случай потери кластера.
#   backup.sh          одна копия сейчас       backup.sh --daily    раз в сутки, вечно
# Окружение: DATABASE_URL, S3_*, S3_BUCKET_PREFIX, BACKUP_CERT (PEM; переводы строк можно писать как \n).
set -euo pipefail
here=$(dirname "$0")
: "${DATABASE_URL:?}" "${BACKUP_CERT:?нужен открытый сертификат копий — docs/KZ1_RUNBOOK.md}"
# shellcheck source=s3.sh
. "$here/s3.sh"
# shellcheck source=pg.sh
. "$here/pg.sh"
pg_env "$DATABASE_URL"
STATE="${STATE_DIR:-/state}"

once() {
  local name size
  printf '%b\n' "$BACKUP_CERT" > /tmp/backup-cert.pem
  openssl x509 -in /tmp/backup-cert.pem -noout || { echo "✗ BACKUP_CERT — не сертификат"; return 1; }
  name="db/$(date -u +%Y/%m/%Y%m%dT%H%M%SZ).dump.cms"
  # Открытый дамп на диск не пишется: pg_dump → openssl по трубе.
  pg_dump --format=custom --compress=6 --no-owner \
    | openssl cms -encrypt -binary -stream -outform DER -aes-256-gcm /tmp/backup-cert.pem > /tmp/backup.cms || { echo "✗ копия не снята"; return 1; }
  size=$(stat -c %s /tmp/backup.cms)
  [ "$size" -gt 10000 ] || { echo "✗ копия подозрительно мала: $size байт"; return 1; }
  s3 PUT "${S3_BUCKET_PREFIX:-}backups/$name" -T /tmp/backup.cms -o /tmp/backup.answer || { echo "✗ копия не загружена"; head -c 300 /tmp/backup.answer; return 1; }
  : > /tmp/backup.cms
  date +%s > "$STATE/last-ok"
  echo "✓ копия $name, $((size / 1024)) КБ"
}

if [ "${1:-}" != "--daily" ]; then once; exit; fi
while true; do
  last=$(cat "$STATE/last-ok" 2> /dev/null || echo 0)
  if [ $(($(date +%s) - last)) -ge 86400 ]; then once || sleep 1200; fi
  sleep 600
done
