#!/usr/bin/env bash
# #1749: строка подключения → переменные libpq (PG*). psql, pg_dump и pg_restore читают их сами, и пароля базы нет в
# аргументах процесса: список процессов (ps, /proc) на машине виден всем, а окружение — только владельцу.
#   . "$here/pg.sh"; pg_env "$DATABASE_URL"
# Формат — как у libpq: postgres://имя:пароль@хост:порт[,хост:порт]/база?параметр=значение. Непонятное — отказ: в ошибке
# только имя параметра, без значений.

pg_unescape() {
  # %41 → A; обратная черта в пароле остаётся собой (printf %b иначе прочёл бы её как команду)
  local v="${1//\\/\\\\}"
  if [[ "$v" =~ %([^0-9a-fA-F]|.[^0-9a-fA-F]|.?$) ]]; then echo "✗ строка подключения: неверный %-код" >&2; return 2; fi
  printf '%b' "${v//%/\\x}"
}

pg_env() {
  local url="$1" rest authority user_part="" hosts path="" query="" h name value hostlist="" ports=""
  unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE PGSSLMODE PGSSLROOTCERT PGTARGETSESSIONATTRS PGCONNECT_TIMEOUT PGAPPNAME PGCHANNELBINDING PGGSSENCMODE
  case "$url" in postgres://* | postgresql://*) rest="${url#*://}" ;; *) echo "✗ строка подключения: ждали postgres://…" >&2; return 2 ;; esac
  if [[ "$rest" == *\?* ]]; then query="${rest#*\?}"; rest="${rest%%\?*}"; fi
  authority="${rest%%/*}"
  [[ "$rest" == */* ]] && path="${rest#*/}"
  hosts="$authority"
  if [[ "$authority" == *@* ]]; then user_part="${authority%@*}"; hosts="${authority##*@}"; fi
  if [ -n "$user_part" ]; then
    PGUSER=$(pg_unescape "${user_part%%:*}") || return 2
    export PGUSER
    if [[ "$user_part" == *:* ]]; then PGPASSWORD=$(pg_unescape "${user_part#*:}") || return 2; export PGPASSWORD; fi
  fi
  [ -n "$hosts" ] || { echo "✗ строка подключения: нет хоста" >&2; return 2; }
  local IFS=,
  for h in $hosts; do
    if [[ "$h" == \[*\]* ]]; then value="${h#\[}"; value="${value%%\]*}"; h="${h#*\]}"; else value="${h%%:*}"; h="${h#"$value"}"; fi
    hostlist+="${hostlist:+,}$value"
    ports+="${ports:+,}$([[ "$h" == :?* ]] && echo "${h#:}" || echo 5432)"
  done
  export PGHOST="$hostlist" PGPORT="$ports"
  if [ -n "$path" ]; then PGDATABASE=$(pg_unescape "$path") || return 2; export PGDATABASE; fi
  IFS='&'
  for h in $query; do
    [ -n "$h" ] || continue
    name="${h%%=*}"
    value=$(pg_unescape "${h#*=}") || return 2
    case "$name" in
      sslmode) export PGSSLMODE="$value" ;;
      sslrootcert) export PGSSLROOTCERT="$value" ;;
      target_session_attrs) export PGTARGETSESSIONATTRS="$value" ;;
      connect_timeout) export PGCONNECT_TIMEOUT="$value" ;;
      application_name) export PGAPPNAME="$value" ;;
      channel_binding) export PGCHANNELBINDING="$value" ;;
      gssencmode) export PGGSSENCMODE="$value" ;;
      options) export PGOPTIONS="$value" ;;
      uselibpqcompat) ;; # параметр драйвера приложения, сервера не касается
      *) echo "✗ строка подключения: незнакомый параметр $name" >&2; return 2 ;;
    esac
  done
}
