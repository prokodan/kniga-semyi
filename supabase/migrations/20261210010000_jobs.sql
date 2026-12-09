-- А2б (флаг jobs_v2, #953): очередь фоновых заданий на Postgres — замена pg_cron + pg_net + самовызовов функций.
-- Только добавляет: одна таблица, индексы, grant, RLS. Ни pg_cron, ни SQL-функций под rpc: захват делает код
-- (lib/db/jobs.ts — сравнение-и-замена через PostgREST; lib/jobs/sql-store.ts — select … for update skip locked для
-- прямого Postgres: контейнер kz1 / каркас А3в). Подробности — docs/JOBS.md.
--
-- Строка = одно задание. kind — имя из реестра lib/jobs/registry.ts; key — идемпотентность: пока задание в очереди
-- или выполняется, второе с тем же key не встаёт (insert … on conflict do nothing). Задание события по окончании
-- освобождает key (key || '#' || id) — следующее событие встанет; задание расписания («cron:<имя>:<минута>») key
-- держит — одна минута расписания выполняется один раз, сколько бы источников тика ни пришло.
-- available_at: для queued — когда можно брать; для running — конец аренды (функцию убили — после него задание
-- возьмёт другой тик). В payload и last_error — только id, числа и коды: без текстов семей и токенов.

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  key text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'dead')),
  available_at timestamptz not null default now(),
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  locked_by uuid,
  last_error text,
  result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  finished_at timestamptz
);

create unique index if not exists jobs_key_uniq on public.jobs (key);
-- выборка тика: только живые строки, по времени
create index if not exists jobs_ready_idx on public.jobs (available_at) where status in ('queued', 'running');
-- очистка и «упало за сутки» для бота
create index if not exists jobs_finished_idx on public.jobs (finished_at) where status in ('done', 'dead');

grant all on table public.jobs to service_role;
alter table public.jobs enable row level security;
