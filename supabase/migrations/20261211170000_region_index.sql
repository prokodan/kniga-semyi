-- А2г-2 (#981, ADR 0001 §3.1–§3.2, docs/REGIONS.md §4–5): глобальные индексы «где лежит» — семья, ссылка, аккаунт → регион данных.
-- Только добавляет. Глобальная часть (стек eu), без ПД: ни имён, ни почт, ни токенов в открытом виде.
--   token_index.token_hmac   — HMAC-SHA256(TOKEN_PEPPER, токен ссылки) = family_tokens.token_hash региона (А1б);
--   account_index.login_hmac — HMAC-SHA256(AUTH_PEPPER, почта)          = accounts.email_hmac региона (S1б).
-- Тот же HMAC, что в регионе: переезд (А6) переписывает индекс по строкам региона, не зная открытых значений.
-- Пишет и читает код за флагом regions_v1; строки нет — регион eu (все семьи и аккаунты до индекса живут в eu).

-- 1) Семья → регион. Истина о том, где семья (переезд — сравнение-и-замена по epoch, ADR 0001 §4.1 «switching»).
create table if not exists public.family_index (
  family_id uuid primary key,
  region text not null check (region ~ '^[a-z][a-z0-9]{1,15}$'),
  epoch integer not null default 0 check (epoch >= 0),
  state text not null default 'active' check (state in ('active', 'moving')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.family_index is 'А2г-2: id семьи → регион данных (lib/regions). Глобальная, без ПД. epoch растёт при каждом переезде.';
grant all on table public.family_index to service_role;
alter table public.family_index enable row level security;
create index if not exists family_index_region_idx on public.family_index (region);

-- 2) Ссылка семьи → регион. Без family_id: глобальная часть не связывает ссылку с семьёй.
create table if not exists public.token_index (
  token_hmac text primary key check (token_hmac ~ '^[0-9a-f]{64}$'),
  region text not null check (region ~ '^[a-z][a-z0-9]{1,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.token_index is 'А2г-2: HMAC(TOKEN_PEPPER, токен ссылки) → регион данных. Глобальная, без ПД и без id семьи.';
grant all on table public.token_index to service_role;
alter table public.token_index enable row level security;

-- 3) Аккаунт → регион (решение Данила по #982: аккаунт живёт в регионе своих семей; глобально — только этот индекс).
create table if not exists public.account_index (
  login_hmac text primary key check (login_hmac ~ '^[0-9a-f]{64}$'),
  region text not null check (region ~ '^[a-z][a-z0-9]{1,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.account_index is 'А2г-2 (#982): HMAC(AUTH_PEPPER, почта) → регион аккаунта. Глобальная, без почты и без имени.';
grant all on table public.account_index to service_role;
alter table public.account_index enable row level security;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей может не быть)
do $do$
begin
  revoke all on table public.family_index, public.token_index, public.account_index from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
