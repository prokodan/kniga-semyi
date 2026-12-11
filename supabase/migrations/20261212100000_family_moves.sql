-- А6-1 (ADR 0001 §4, решение Данила 3A, docs/REGIONS.md §4): переезд семьи между регионами. Только добавляет.
-- Переезд = копия → сверка → указатель (family_index) → 14 дней старая копия только для чтения → уничтожение ключа и данных
-- в старом регионе; откат — до уничтожения ключа. Пишет lib/regions/move (задание очереди family.move), флаг regions_v1.
-- Без ПД: id семьи, id регионов, коды состояний и причин, счётчики.

-- 1) Переезды (глобальная часть = стек eu; в регионах таблица есть, но пустая — миграции одни на все регионы).
create table if not exists public.family_moves (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null,
  from_region text not null check (from_region ~ '^[a-z][a-z0-9]{1,15}$'),
  to_region text not null check (to_region ~ '^[a-z][a-z0-9]{1,15}$'),
  -- состояние для кнопки (А5-1): planned → copying → verifying → switched → old_readonly → destroyed; rolled_back; failed
  state text not null default 'planned'
    check (state in ('planned', 'copying', 'verifying', 'switched', 'old_readonly', 'destroyed', 'rolled_back', 'failed')),
  -- шаг внутри состояния (preflight, drain, clean_target, keys, rows, files, verify_rows, verify_files, switch, …, done)
  step text not null default 'preflight',
  -- курсор шага (номер таблицы, последний ключ, последний файл) и счётчики сверки — только числа и id
  cursor jsonb not null default '{}'::jsonb,
  -- цепочка заданий: fwd — переезд, rb — откат (задание чужой цепочки ничего не делает)
  chain text not null default 'fwd' check (chain in ('fwd', 'rb')),
  rollback boolean not null default false,
  -- оптимистическая блокировка: каждый шаг пишет прогресс сравнением-и-заменой по version
  version integer not null default 0,
  -- код причины (отказ, сбой) — короткий, без текста: preflight:target_planned, verify:stories, …
  reason text check (reason is null or reason ~ '^[a-z0-9_:.-]{1,80}$'),
  -- кто запросил и зачем — вид актёра и код причины (owner_request, support, …), без имён
  actor_kind text not null check (actor_kind ~ '^[a-z_]{1,20}$'),
  request_code text not null check (request_code ~ '^[a-z0-9_]{1,40}$'),
  -- итог: счётчики строк по таблицам и файлов — только числа
  report jsonb not null default '{}'::jsonb,
  locked_at timestamptz,
  switched_at timestamptz,
  purge_after timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.family_moves is 'А6-1: переезд семьи между регионами (ADR 0001 §4). Глобальная, без ПД: id, регионы, состояние, коды, счётчики.';
grant all on table public.family_moves to service_role;
alter table public.family_moves enable row level security;
-- одна активная операция на семью (ADR 0001 §4)
create unique index if not exists family_moves_active_uidx on public.family_moves (family_id)
  where state in ('planned', 'copying', 'verifying', 'switched', 'old_readonly');
create index if not exists family_moves_family_idx on public.family_moves (family_id, created_at desc);

-- 2) Журнал переходов (ADR 0001 §4.4): без имён и текстов.
create table if not exists public.family_move_events (
  id bigint generated always as identity primary key,
  move_id uuid not null references public.family_moves(id) on delete cascade,
  at timestamptz not null default now(),
  from_state text,
  to_state text not null,
  step text,
  actor_kind text not null,
  code text check (code is null or code ~ '^[a-z0-9_:.-]{1,80}$')
);
comment on table public.family_move_events is 'А6-1: журнал переезда семьи (ADR 0001 §4.4) — состояния и коды, без ПД.';
grant all on table public.family_move_events to service_role;
grant usage, select on sequence public.family_move_events_id_seq to service_role;
alter table public.family_move_events enable row level security;
create index if not exists family_move_events_move_idx on public.family_move_events (move_id, at);

-- 3) Региональная часть: блокировка записи на время копии и отметка «семья переехала» в старом регионе.
alter table public.families add column if not exists write_locked_at timestamptz;
alter table public.families add column if not exists moved_to text check (moved_to is null or moved_to ~ '^[a-z][a-z0-9]{1,15}$');
alter table public.families add column if not exists moved_at timestamptz;
comment on column public.families.write_locked_at is 'А6-1: запись семьи закрыта (идёт переезд; в старом регионе — навсегда, до уничтожения копии).';
comment on column public.families.moved_to is 'А6-1: семья переехала в этот регион — здесь старая копия только для чтения до уничтожения.';

do $do$
begin
  revoke all on table public.family_moves, public.family_move_events from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
