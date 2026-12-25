#!/usr/bin/env bash
# С2: миграции supabase/migrations на обычном Postgres — без Supabase CLI и без прав суперпользователя (Yandex Managed
# PostgreSQL). Те же файлы, что у eu, по порядку; каждая миграция — одна транзакция вместе с отметкой о применении.
# Повторный запуск безопасен: применённые пропускаются. Отметки — в supabase_migrations.schema_migrations (та же таблица,
# что у Supabase CLI), поэтому базу потом можно вести любым из двух способов.
#
#   DATABASE_URL=postgres://… ./migrate.sh           применить новые
#   DATABASE_URL=postgres://… ./migrate.sh --dry-run показать, что будет применено
#
# В управляемой базе роли SQL-командой не создать: их заводят в консоли заранее (docs/KZ1_RUNBOOK.md, шаг «Пользователи
# базы»), скрипт проверяет, что они есть, и пропускает только строки, которые требуют прав суперпользователя (список — ниже).
set -euo pipefail

DIR="${MIGRATIONS_DIR:-/kz1/migrations}"
DRY=0
[ "${1:-}" = "--dry-run" ] && DRY=1
[ -n "${DATABASE_URL:-}" ] || { echo "✗ не задан DATABASE_URL"; exit 2; }
# shellcheck source=pg.sh
. "$(dirname "$0")/pg.sh"
pg_env "$DATABASE_URL"
[ -d "$DIR" ] || { echo "✗ нет папки миграций $DIR"; exit 2; }

ROLES=(service_role region_index_reader keystore_app eval_reader)

q() { psql -X -v ON_ERROR_STOP=1 -Atq "$@"; }

can_create_roles=$(q -c "select rolsuper or rolcreaterole from pg_roles where rolname = current_user")

if [ "$can_create_roles" != "t" ]; then
  missing=()
  for r in "${ROLES[@]}"; do
    [ "$(q -c "select count(*) from pg_roles where rolname = '$r'")" = "1" ] || missing+=("$r")
  done
  if [ ${#missing[@]} -gt 0 ]; then
    echo "✗ в базе нет пользователей: ${missing[*]}"
    echo "  Создайте их в консоли: кластер PostgreSQL → Пользователи → Создать (docs/KZ1_RUNBOOK.md)."
    exit 3
  fi
  if [ "$(q -c "select pg_has_role(current_user, 'keystore_app', 'member')")" != "t" ]; then
    echo "✗ пользователь базы не входит в keystore_app."
    echo "  Консоль: Пользователи → ваш пользователь → Изменить → Гранты → добавить keystore_app."
    exit 3
  fi
elif [ "$(q -c "select count(*) from pg_roles where rolname = 'service_role'")" = "0" ]; then
  # Обычный Postgres с правом создавать роли (CI, своя ВМ): остальные роли миграции заведут сами.
  [ "$DRY" = 1 ] || q -c "create role service_role nologin"
fi

if [ "$DRY" = 0 ]; then
  q <<'SQL'
set client_min_messages = warning;
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
-- Схема storage есть только у Supabase. Миграции вписывают в неё имена бакетов — здесь это пустая заглушка, файлы лежат в S3.
create schema if not exists storage;
create table if not exists storage.buckets (id text primary key, name text, public boolean);
SQL
fi

has_journal=$(q -c "select to_regclass('supabase_migrations.schema_migrations') is not null")
applied=""
[ "$has_journal" = "t" ] && applied=$(q -c "select version from supabase_migrations.schema_migrations")

# Строки, для которых нужны права создавать роли. Больше ничего из миграций не меняется. Не нашли строку — миграцию
# переписали, останавливаемся: молча пропускать чужой текст нельзя.
adapt() {
  local file="$1" base
  base=$(basename "$file")
  if [ "$can_create_roles" = "t" ]; then cat "$file"; return; fi
  case "$base" in
    20261210130000_eval_reader.sql)
      grep -q '^alter role eval_reader ' "$file" || { echo "✗ $base: нет ожидаемых строк alter role" >&2; return 1; }
      sed -E 's/^alter role eval_reader .*$/-- kz1: пропущено, настройки роли — в консоли/' "$file" ;;
    20261211130000_keystore_role.sql)
      grep -q "execute format('grant keystore_app to %I', current_user);" "$file" && grep -q '^ *grant keystore_app to postgres;' "$file" \
        || { echo "✗ $base: нет ожидаемых строк grant keystore_app" >&2; return 1; }
      sed -E "s/execute format\('grant keystore_app to %I', current_user\);/null; -- kz1: грант выдан в консоли/; s/^( *)grant keystore_app to postgres;/\1null;/" "$file" ;;
    *) cat "$file" ;;
  esac
}

n=0
for f in "$DIR"/*.sql; do
  base=$(basename "$f" .sql)
  version=${base%%_*}
  name=${base#*_}
  if grep -qx "$version" <<< "$applied"; then continue; fi
  n=$((n + 1))
  if [ "$DRY" = 1 ]; then echo "· $base"; continue; fi
  sql=$(adapt "$f")
  if ! { printf '%s\n' "$sql"; printf "\ninsert into supabase_migrations.schema_migrations (version, name) values ('%s', '%s');\n" "$version" "$name"; } \
    | PGOPTIONS="${PGOPTIONS:-} -c client_min_messages=warning" psql -X -q -v ON_ERROR_STOP=1 -1 -f - > /dev/null; then
    echo "✗ $base — остановились, эта миграция не применена (предыдущие — на месте)"
    exit 1
  fi
  echo "✓ $base"
done
if [ "$DRY" = 1 ]; then echo "к применению: $n"; exit 0; fi

# Те же проверки, что npm run db:check: права service_role и RLS у каждой таблицы public.
bad=$(q -c "select string_agg(c.relname, ', ') from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and (not c.relrowsecurity or not has_table_privilege('service_role', c.oid, 'select,insert,update,delete'))")
[ -z "$bad" ] || { echo "✗ таблицы без RLS или без прав service_role: $bad"; exit 1; }
echo "✓ применено новых: $n; всего таблиц: $(q -c "select count(*) from pg_tables where schemaname = 'public'")"
