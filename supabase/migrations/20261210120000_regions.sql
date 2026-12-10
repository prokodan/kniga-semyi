-- А2г (#969, docs/REGIONS.md): реестр регионов данных — регион по умолчанию по стране и регион данных семьи.
-- Только добавляет. Поведение не меняется: все страны → eu, все семьи → eu; маршрутизация по data_region — флаг regions_v1.
--
-- families.region (2C-1) — страна рассказчика (ISO). families.data_region — id региона (lib/regions), где физически
-- лежат данные семьи. Разные поля: страна не меняется при переезде, регион данных — меняется (А6).

-- 1) Регион по умолчанию для НОВЫХ семей по стране. Глобальная таблица (без ПД): страна → id региона.
--    Меняет её суперадминка (А5); пока только seed. Страны вне таблицы — строка ZZ; нет и её — eu (код, lib/regions).
create table if not exists public.region_defaults (
  country text primary key check (country ~ '^[A-Z]{2}$'),
  region_id text not null default 'eu' check (region_id ~ '^[a-z][a-z0-9]{1,15}$'),
  updated_at timestamptz not null default now()
);

comment on table public.region_defaults is 'А2г: страна рассказчика (ISO alpha-2, ZZ — другая) → регион данных новой семьи (id из lib/regions). Глобальная, без ПД.';

grant all on table public.region_defaults to service_role;
alter table public.region_defaults enable row level security;

-- seed: все страны списка /start (lib/family-region.ts) и «другая» → eu
insert into public.region_defaults (country, region_id) values
  ('KZ', 'eu'), ('RU', 'eu'), ('KG', 'eu'), ('UZ', 'eu'), ('KR', 'eu'), ('ZZ', 'eu')
on conflict (country) do nothing;

-- 2) Регион данных семьи. Константный default — без перезаписи таблицы (Postgres ≥ 11); все существующие строки — eu.
--    Новая семья: код пишет значение из region_defaults только если оно не eu (до миграции колонки нет — не пишем).
alter table public.families add column if not exists data_region text not null default 'eu';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'families_data_region_format') then
    alter table public.families add constraint families_data_region_format check (data_region ~ '^[a-z][a-z0-9]{1,15}$');
  end if;
end $$;

comment on column public.families.data_region is 'А2г: id региона данных (eu, kz1, ru1 — lib/regions), где физически лежат данные семьи. Не страна — страна в region.';

-- Счётчики /admin/regions (count по региону) и будущий выбор семей региона для переезда (А6)
create index if not exists families_data_region_idx on public.families (data_region);
