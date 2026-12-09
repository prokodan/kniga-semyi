-- А1в (Z6, ARCH_PLAN §3, ADR 0002): кэш ИИ без бессрочных текстов семей. Только добавляет.
-- До этого ai_cache хранил ответы моделей (тексты рассказов семей) без family_id и без срока: удалить «данные семьи»
-- из него было нельзя, а картинки сказок (base64, ≈ 1,7 МБ каждая) занимали 65 % базы прода.
--   family_id  — чья запись; удаление семьи удаляет её кэш каскадом (on delete cascade). null — общие ответы без семьи
--                (озвучка вопросов библиотеки, оценщик банка и т. п.): бессрочно, как и раньше;
--   expires_at — срок: 30 дней для ответов с family_id (lib/ai/config.ts → CACHE_TTL_DAYS), null — бессрочно.
--                Истёкшие записи роутер не читает, а cron-тик убирает порциями (ai_cache_expired + ai_cache_drop).
-- Картинки (шаг illustrate) роутер кладёт в бакет illustrations, путь «<family_id>/cache/<хэш>.<расширение>»
-- (без семьи — «_shared/cache/…»), а в output пишет ссылку {"_file": {"bucket", "path", "mimeType"}}.
alter table public.ai_cache add column if not exists family_id uuid references public.families(id) on delete cascade;
alter table public.ai_cache add column if not exists expires_at timestamptz;

-- «Что удалить у семьи» и каскад по внешнему ключу — по family_id; «что истекло» — по сроку (только строки со сроком)
create index if not exists ai_cache_family_idx on public.ai_cache (family_id) where family_id is not null;
create index if not exists ai_cache_expires_idx on public.ai_cache (expires_at) where expires_at is not null;

-- Очистка порциями в два шага (файлы удаляются ДО строк: упали посередине — строка остаётся и найдётся на следующем тике,
-- а не остаётся файл без ссылки):
--   ai_cache_expired(batch, now) — до batch истёкших строк: хэш и ссылка на файл (бакет и путь, без текстов; null — файла нет);
--   ai_cache_drop(hashes, now)   — удаляет из них те, что всё ещё истекли (строку, обновлённую за это время, не трогаем).
-- Вызывает только сервер (service_role) из cron-тика (lib/ai/cache-clean.ts).
create or replace function public.ai_cache_expired(batch integer default 100, p_now timestamptz default now())
returns table (input_hash text, bucket text, path text)
language sql stable security definer set search_path = '' as $fn$
  select c.input_hash, c.output #>> '{_file,bucket}', c.output #>> '{_file,path}'
    from public.ai_cache c
   where c.expires_at is not null and c.expires_at <= p_now
   order by c.expires_at
   limit greatest(1, least(coalesce(batch, 100), 1000))
$fn$;

create or replace function public.ai_cache_drop(hashes text[], p_now timestamptz default now()) returns integer
language sql security definer set search_path = '' as $fn$
  with gone as (
    delete from public.ai_cache c
     where c.input_hash = any(hashes) and c.expires_at is not null and c.expires_at <= p_now
    returning 1
  )
  select count(*)::integer from gone
$fn$;

revoke all on function public.ai_cache_expired(integer, timestamptz) from public;
revoke all on function public.ai_cache_drop(text[], timestamptz) from public;
grant execute on function public.ai_cache_expired(integer, timestamptz) to service_role;
grant execute on function public.ai_cache_drop(text[], timestamptz) to service_role;
-- В Supabase у anon / authenticated есть права по умолчанию на новые функции public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on function public.ai_cache_expired(integer, timestamptz) from anon, authenticated;
  revoke all on function public.ai_cache_drop(text[], timestamptz) from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
