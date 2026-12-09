-- А1е (чат 09.12, ADR 0003 §3): журнал доступа к данным семьи. Принцип приватности №1: в админке всё обезличено;
-- до суперадминки (А5) содержимое одной семьи открывается действием «Показать данные семьи» с причиной — строка здесь
-- пишется ДО того, как админка покажет данные, и сразу уходит тревога в бот.
--
-- Только добавление: у service_role — select и insert, без update / delete / truncate. Внешнего ключа на families нет
-- намеренно: удаление семьи (delete-families) не должно стирать журнал о ней. В строке нет текстов семьи, имён,
-- токенов и контактов: кто (роль и обезличенный id входа), когда, семья (id), действие, что открыто, код причины,
-- номер обращения (латиница и цифры), хэш IP.
-- А5 продолжит ту же таблицу (actor_kind superadmin / org / system, grant_id) — только добавляя колонки.

create table public.access_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_kind text not null check (actor_kind in ('family', 'org', 'operator', 'superadmin', 'system')),
  actor_id text not null check (length(actor_id) between 1 and 80),
  family_id uuid,
  action text not null check (action ~ '^[a-z][a-z_]{1,29}$'),
  resource text check (length(resource) <= 200),
  reason_code text check (reason_code ~ '^[a-z][a-z_]{1,29}$'),
  ticket text check (ticket ~ '^[A-Za-z0-9#/._-]{1,40}$'),
  ip_hash text check (length(ip_hash) <= 64)
);
create index access_log_family_at on public.access_log (family_id, at desc);
create index access_log_at on public.access_log (at desc);

alter table public.access_log enable row level security;
grant select, insert on table public.access_log to service_role;
grant usage, select on sequence public.access_log_id_seq to service_role;
revoke update, delete, truncate on table public.access_log from service_role;
-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.access_log from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
