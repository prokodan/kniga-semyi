#!/usr/bin/env bash
# С2: обновление kz1 на виртуальной машине. Раз в 5 минут (kz1-update.timer): взять настройки из Lockbox и образы с меткой
# kz1 из реестра; что-то изменилось — применить миграции и перезапустить. Ничего не изменилось — ничего не делать.
# Постоянных ключей на машине нет: доступ даёт сервисный аккаунт ВМ (IAM-токен из метаданных, живёт часы).
# Откат версии — тем же путём: workflow kz1-image с прежним коммитом (docs/KZ1_RUNBOOK.md); миграции только добавляют.
# Адреса — из документации Yandex Cloud, просмотрено 22.12.2026:
#   https://yandex.cloud/ru-kz/docs/lockbox/api-ref/Payload/get · https://yandex.cloud/en/docs/compute/operations/vm-metadata/get-vm-metadata
set -euo pipefail
ROOT="${KZ1_ROOT:-/opt/kz1}"
# host.env: REGISTRY (registry.yandexcloud.kz/<id реестра>), LOCKBOX_SECRET_ID — не секреты, пишет cloud-init.
# shellcheck source=/dev/null
. "$ROOT/host.env"
: "${REGISTRY:?}" "${LOCKBOX_SECRET_ID:?}"
LOCKBOX_HOST="${LOCKBOX_HOST:-https://dpl.lockbox.api.yandexcloud.kz}"
METADATA="${METADATA:-http://169.254.169.254}"
TAG="${KZ1_TAG:-kz1}"
APP_PORT="${APP_PORT:-3000}"
umask 077
exec 9> "$ROOT/update.lock"
flock -n 9 || { echo "уже идёт"; exit 0; }
mkdir -p "$ROOT/env"

token=$(curl -sS --fail --max-time 10 -H 'Metadata-Flavor: Google' "$METADATA/computeMetadata/v1/instance/service-accounts/default/token" | jq -er .access_token) \
  || { echo "✗ нет IAM-токена: к машине не привязан сервисный аккаунт"; exit 1; }

# --- настройки: Lockbox → env/kz1.env
curl -sS --fail --max-time 20 -K <(printf 'header = "Authorization: Bearer %s"\n' "$token") \
  "$LOCKBOX_HOST/lockbox/v1/secrets/$LOCKBOX_SECRET_ID/payload" > "$ROOT/env/payload.json" \
  || { echo "✗ Lockbox не отдал секрет: проверьте id и роль lockbox.payloadViewer"; exit 1; }
python3 "$ROOT/env-from-lockbox.py" "$ROOT/env/payload.json" "$ROOT/env/kz1.env.new" || { : > "$ROOT/env/payload.json"; exit 1; }
: > "$ROOT/env/payload.json"

# --- образы
printf '%s' "$token" | docker login --username iam --password-stdin "${REGISTRY%%/*}" > /dev/null 2>&1 || { echo "✗ реестр не пустил: роль cloud-registry.artifacts.puller"; exit 1; }
docker pull -q "$REGISTRY/app:$TAG" > /dev/null
docker pull -q "$REGISTRY/ops:$TAG" > /dev/null
id_of() { docker image inspect "$1" --format "$2"; }
commit_of() { id_of "$1" '{{range .Config.Env}}{{println .}}{{end}}' | sed -n "s/^$2=//p"; }
app_commit=$(commit_of "$REGISTRY/app:$TAG" APP_COMMIT)
ops_commit=$(commit_of "$REGISTRY/ops:$TAG" KZ1_COMMIT)
[ -n "$app_commit" ] && [ "$app_commit" = "$ops_commit" ] || { echo "образы от разных коммитов (выкладка ещё идёт) — подождём"; exit 0; }

want="$(id_of "$REGISTRY/app:$TAG" '{{.Id}}') $(id_of "$REGISTRY/ops:$TAG" '{{.Id}}') $(sha256sum < "$ROOT/env/kz1.env.new")"
if [ "$want" = "$(cat "$ROOT/applied" 2> /dev/null || true)" ]; then exit 0; fi
echo "новое: коммит ${app_commit:0:7}"

# --- файлы машины из служебного образа (compose, Caddyfile, этот сценарий) — той же версии, что сайт
cid=$(docker create "$REGISTRY/ops:$TAG")
docker cp -q "$cid:/kz1/host/." "$ROOT/next"
docker rm "$cid" > /dev/null
caddy_same=0; cmp -s "$ROOT/next/Caddyfile" "$ROOT/Caddyfile" && caddy_same=1
install -m 600 "$ROOT/env/kz1.env.new" "$ROOT/env/kz1.env"
install -m 644 "$ROOT/next/compose.yaml" "$ROOT/next/Caddyfile" "$ROOT/next/env-from-lockbox.py" "$ROOT/"
printf 'APP_IMAGE=%s\nOPS_IMAGE=%s\nAPP_PORT=%s\n' "$REGISTRY/app:$TAG" "$REGISTRY/ops:$TAG" "$APP_PORT" > "$ROOT/.env"
cd "$ROOT"
docker compose config -q
# Миграции — до новой версии сайта: они только добавляют, старая версия с ними работает.
docker compose run --rm migrate
docker compose run --rm buckets
docker compose up -d --remove-orphans
# Файл подменён целиком: работающий caddy держит прежний, пока его не перезапустить.
[ "$caddy_same" = "1" ] || docker compose restart caddy
for _ in $(seq 1 60); do
  if curl -fsS --max-time 5 "http://127.0.0.1:$APP_PORT/api/health" > /dev/null 2>&1; then
    printf '%s' "$want" > "$ROOT/applied"
    echo "✓ коммит ${app_commit:0:7} работает"
    docker image prune -f > /dev/null
    # Себя меняем последним и подменой файла: работающий сценарий дочитывает прежний.
    install -m 755 "$ROOT/next/kz1-update.sh" "$ROOT/kz1-update.sh.new" && mv "$ROOT/kz1-update.sh.new" "$ROOT/kz1-update.sh"
    exit 0
  fi
  sleep 2
done
echo "✗ сайт не ответил за 2 минуты: docker compose logs app"
exit 1
