#!/usr/bin/env bash
# С2: бакеты kz1 (BUCKETS в lib/db/index.ts + backups) и CORS для записи голоса из браузера. Повторный запуск безопасен.
# Публичным не делает ничего: доступ на чтение к voice-public открывает Данил в консоли (docs/KZ1_RUNBOOK.md).
# Окружение: S3_*, S3_BUCKET_PREFIX (имена бакетов в облаке общие на всех клиентов — префикс обязателен), APP_ORIGIN.
set -euo pipefail
here=$(dirname "$0")
: "${S3_BUCKET_PREFIX:?имена бакетов уникальны на всё облако — нужен префикс, например kniga-kz1-}" "${APP_ORIGIN:?}"
# shellcheck source=s3.sh
. "$here/s3.sh"

cat > /tmp/cors.xml <<XML
<CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><CORSRule><AllowedOrigin>${APP_ORIGIN%/}</AllowedOrigin><AllowedMethod>GET</AllowedMethod><AllowedMethod>HEAD</AllowedMethod><AllowedMethod>PUT</AllowedMethod><AllowedHeader>*</AllowedHeader><ExposeHeader>ETag</ExposeHeader><MaxAgeSeconds>3600</MaxAgeSeconds></CORSRule></CORSConfiguration>
XML
md5=$(openssl md5 -binary /tmp/cors.xml | base64)

# Yandex Object Storage создаёт бакет без тела запроса (https://yandex.cloud/ru-kz/docs/storage/s3/api-ref/bucket/create,
# 22.12.2026); другие S3 вне us-east-1 требуют назвать регион — тогда повторяем с ним.
create() {
  s3 PUT "$1" -o /tmp/s3.answer 2> /tmp/s3.err && return 0
  grep -q IllegalLocationConstraint /tmp/s3.answer || return 1
  s3 PUT "$1" -H 'Content-Type: application/xml' -o /tmp/s3.answer \
    --data-binary "<CreateBucketConfiguration xmlns=\"http://s3.amazonaws.com/doc/2006-03-01/\"><LocationConstraint>$S3_REGION</LocationConstraint></CreateBucketConfiguration>"
}

for b in audio photos books illustrations voice voice-public backups; do
  name="$S3_BUCKET_PREFIX$b"
  if s3 GET "$name?list-type=2&max-keys=1" -o /tmp/s3.answer 2> /tmp/s3.err; then
    echo "· $name уже есть"
  elif create "$name"; then
    echo "✓ $name создан"
  else
    echo "✗ $name не создан: $(head -c 300 /tmp/s3.answer)"
    echo "  Нет права storage.editor у сервисного аккаунта или имя занято другим клиентом облака — тогда смените префикс."
    exit 1
  fi
  [ "$b" = backups ] && continue
  s3 PUT "$name?cors=" -H "Content-MD5: $md5" -H 'Content-Type: application/xml' --data-binary @/tmp/cors.xml -o /tmp/s3.answer \
    || { echo "✗ $name: CORS не задан: $(head -c 300 /tmp/s3.answer)"; exit 1; }
done
echo "✓ бакеты и CORS (${APP_ORIGIN%/}) на месте"
