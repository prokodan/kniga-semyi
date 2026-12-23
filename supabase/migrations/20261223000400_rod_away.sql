-- Р5е (docs/v3/ROD.md §8.6, §9.3, §10.5): пауза в Роде, пока книга живёт в другом регионе, и письма о просьбе «уберите меня».
-- Только добавляет: прежний код эти таблицы и колонку не читает.

-- Отложенные строки Рода уехавшей книги. Остаются в прежнем регионе и поэтому без связи с families: самой книги здесь уже нет.
-- data — только id, состояния и даты; слов и имён нет.
create table if not exists public.rod_parked (
  family_id uuid not null,
  rod_id uuid not null references public.rods(id) on delete cascade,
  data jsonb not null,
  told boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (family_id, rod_id)
);
create index if not exists rod_parked_rod_idx on public.rod_parked (rod_id);
grant all on table public.rod_parked to service_role;
alter table public.rod_parked enable row level security;

-- Едет вместе с книгой: в каком регионе остался её Род (объяснение владельцу) и слова родства её рассказчика до возвращения.
create table if not exists public.rod_away (
  family_id uuid not null references public.families(id) on delete cascade,
  home_region text not null,
  rods smallint not null default 0,
  kin jsonb not null default '{}'::jsonb,
  since timestamptz not null default now(),
  primary key (family_id, home_region)
);
grant all on table public.rod_away to service_role;
alter table public.rod_away enable row level security;

-- Письмо владельцу «человек просит убрать его данные» ушло: занимаем отметкой до отправки, повторный проход второго не шлёт.
alter table public.person_requests add column if not exists notified_at timestamptz;
create index if not exists person_requests_unsent_idx on public.person_requests (created_at) where state in ('open', 'hidden') and notified_at is null;
