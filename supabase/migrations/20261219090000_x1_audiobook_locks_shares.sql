-- Х1 (#1570, флаг audiobook_v1): надёжность аудиокниги.
--   audiobook_locks — короткие замки по ключу (например, «Прослушать имена» одной строки): двойное нажатие не оплачивает синтез
--     дважды. Замок берётся одним insert … on conflict do update where until < now(); в ключе — только id строки, без текстов.
--   audiobook_shares — номер ссылки родных на аудиокнигу семьи: «Отозвать ссылку» увеличивает rev, старые ссылки (и QR старого
--     PDF) перестают открываться. Без строки — rev 0 (ссылка как до Х1).
create table public.audiobook_locks (
  key text primary key check (length(key) between 1 and 200),
  until timestamptz not null
);

alter table public.audiobook_locks enable row level security;
grant all on table public.audiobook_locks to service_role;

create table public.audiobook_shares (
  family_id uuid primary key,
  rev integer not null default 0 check (rev >= 0),
  updated_at timestamptz not null default now()
);

alter table public.audiobook_shares enable row level security;
grant all on table public.audiobook_shares to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.audiobook_locks from anon, authenticated;
  revoke all on table public.audiobook_shares from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
