-- #906 (Z6): public.bot_limits() — размер базы и хранилища для /status и тревог бота (80 % / 90 %).
-- Только чтение. Через PostgREST эти числа не прочитать, поэтому функция: pg_database_size и сумма размеров
-- storage.objects по бакетам. Никаких имён файлов и путей — только имя бакета и числа. Вызывает бот (service_role).
-- SQL взят из PR #905 («Лимиты: нужна миграция»); отличия: размер по бакетам и защита, если схемы storage нет (PGlite).
--
-- Ответ: { "db_bytes": N, "storage_bytes": N, "buckets": { "<бакет>": N, ... } }
-- Бот читает db_bytes и storage_bytes (lib/bot/ops.ts → limits()).
create or replace function public.bot_limits() returns jsonb
language plpgsql security definer set search_path = '' as $fn$
declare
  r jsonb := jsonb_build_object('db_bytes', pg_database_size(current_database()), 'storage_bytes', 0, 'buckets', '{}'::jsonb);
  total bigint;
  per jsonb;
begin
  -- В Supabase storage.objects есть всегда; в PGlite (npm run db:check) её нет — тогда хранилище = 0.
  if to_regclass('storage.objects') is not null then
    execute $q$
      select coalesce(sum(sz), 0)::bigint,
             coalesce(jsonb_object_agg(bucket_id, sz), '{}'::jsonb)
        from (
          select bucket_id, coalesce(sum((metadata ->> 'size')::bigint), 0)::bigint as sz
            from storage.objects
           group by bucket_id
        ) b
    $q$ into total, per;
    r := jsonb_set(jsonb_set(r, '{storage_bytes}', to_jsonb(total)), '{buckets}', per);
  end if;
  return r;
end
$fn$;

revoke all on function public.bot_limits() from public;
grant execute on function public.bot_limits() to service_role;
-- В Supabase у anon / authenticated есть права по умолчанию на новые функции public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on function public.bot_limits() from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
