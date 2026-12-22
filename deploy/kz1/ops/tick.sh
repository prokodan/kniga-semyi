#!/usr/bin/env bash
# С2: фоновый тик kz1 — раз в минуту POST /api/cron/tick (docs/JOBS.md §4). Заменяет pg_cron + Vault + pg_net Supabase.
# Успех — отметка /tmp/tick.ok (по ней healthcheck). В лог — только ошибки и первый успех после ошибки.
set -uo pipefail
: "${TICK_URL:?}" "${CRON_SECRET:?}"
bad=1
while true; do
  started=$(date +%s)
  # Заголовок — через stdin (-H @-): секрет не попадает в список процессов.
  code=$(printf 'Authorization: Bearer %s\n' "$CRON_SECRET" \
    | curl -sS -o /tmp/tick.body -w '%{http_code}' --max-time "${TICK_TIMEOUT_S:-120}" -X POST -H @- "$TICK_URL" 2> /tmp/tick.err) || true
  if [ "$code" = "200" ]; then
    touch /tmp/tick.ok
    [ "$bad" = 1 ] && echo "✓ тик отвечает"
    bad=0
  else
    echo "✗ тик: ответ ${code:-нет} $(head -c 200 /tmp/tick.err)"
    bad=1
  fi
  [ "${TICK_ONCE:-}" = 1 ] && exit "$bad"
  rest=$((${TICK_EVERY_S:-60} - ($(date +%s) - started)))
  if [ "$bad" = 1 ] && [ "$rest" -gt 10 ]; then rest=10; fi # сайт ещё поднимается — не ждать целую минуту
  if [ "$rest" -gt 0 ]; then sleep "$rest"; fi
done
