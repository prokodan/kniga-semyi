#!/usr/bin/env bash
# С2: восстановить копию kz1 в ПУСТУЮ базу (новый кластер или пробная база). В непустую — отказ: рабочую не затираем.
#   docker compose run --rm -v /root/backup-key.pem:/key.pem:ro -e RESTORE_DATABASE_URL backup /kz1/restore.sh db/2027/01/….dump.cms
# Окружение: RESTORE_DATABASE_URL (куда), S3_*, S3_BUCKET_PREFIX, BACKUP_KEY_FILE (закрытый ключ, по умолчанию /key.pem).
# Роли и расширения в новом кластере уже должны быть заведены в консоли (как при первом запуске): копия их не создаёт.
set -euo pipefail
here=$(dirname "$0")
name="${1:?имя копии: db/ГГГГ/ММ/….dump.cms}"
: "${RESTORE_DATABASE_URL:?куда восстанавливать}"
# shellcheck source=s3.sh
. "$here/s3.sh"
# shellcheck source=pg.sh
. "$here/pg.sh"
pg_env "$RESTORE_DATABASE_URL"
key="${BACKUP_KEY_FILE:-/key.pem}"
[ -r "$key" ] || { echo "✗ нет закрытого ключа копий: $key"; exit 2; }
q() { psql -X -v ON_ERROR_STOP=1 -Atq "$@"; }
n=$(q -c "select count(*) from pg_tables where schemaname = 'public'")
[ "$n" = "0" ] || { echo "✗ в базе уже есть таблицы ($n) — восстановление только в пустую"; exit 3; }
s3 GET "${S3_BUCKET_PREFIX:-}backups/$name" -o /tmp/restore.cms || { echo "✗ копия не скачана"; exit 1; }
openssl cms -decrypt -binary -inform DER -in /tmp/restore.cms -inkey "$key" -out /tmp/restore.dump || { echo "✗ не расшифровалось: ключ не от этой копии?"; exit 1; }
# Расширения и схему public создаёт облако — из списка копии их убираем, остальное как было, с правами ролей.
pg_restore -l /tmp/restore.dump | grep -Ev ' (EXTENSION|COMMENT) - EXTENSION | EXTENSION - | (ACL|COMMENT) - SCHEMA public | SCHEMA - public ' > /tmp/restore.list
pg_restore --exit-on-error --single-transaction --no-owner -L /tmp/restore.list -d "$PGDATABASE" /tmp/restore.dump
: > /tmp/restore.dump
echo "✓ восстановлено таблиц: $(q -c "select count(*) from pg_tables where schemaname = 'public'")"
