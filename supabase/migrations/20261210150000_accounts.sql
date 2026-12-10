-- S1б (docs/v3/AUTH.md, решения Данила 10.12 — Р6–Р10): свой вход по коду на почту, аккаунты, сессии, роли в семье.
-- Флаг accounts_v1 (в Production выключен). Гостевой вход по ссылке семьи (family_tokens) не меняется.
-- Только добавляет: новые таблицы и одна колонка families.owner_claimed_at.
--
-- Принцип приватности №1: почта — персональные данные. В базе нет открытой почты и открытых кодов:
--   email_hmac     = HMAC-SHA256(AUTH_PEPPER, "email:" + нормализованная почта) — поиск аккаунта (lib/auth/core.ts);
--   email_enc      = AES-256-GCM, ключ ACCOUNT_KEY, формат «v1.<версия ключа>.<nonce>.<шифртекст+тег>» (ADR 0002 §3);
--   code_hmac      = HMAC(AUTH_PEPPER, "code:" + email_hmac + ":" + код); challenge_hmac — привязка кода к браузеру;
--   token_hash     = HMAC(AUTH_PEPPER, "session:" + токен сессии); ip_hash / key_hash — HMAC адреса, не сам адрес.
-- Имена отличаются от наброска AUTH.md §5: аккаунты — accounts (так их ждёт S1а: orders.account_id), сессии —
-- auth_sessions (таблица sessions уже занята сессиями интервью). Решение — docs/DECISIONS.md (10.12, S1б).

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  email_hmac text not null check (email_hmac ~ '^[0-9a-f]{64}$'),
  email_enc text not null check (email_enc like 'v1.%' and length(email_enc) <= 600),
  created_at timestamptz not null default now(),
  last_login_at timestamptz,
  deleted_at timestamptz
);
create unique index accounts_email_hmac on public.accounts (email_hmac);

create table public.auth_codes (
  id uuid primary key default gen_random_uuid(),
  email_hmac text not null check (email_hmac ~ '^[0-9a-f]{64}$'),
  code_hmac text not null check (code_hmac ~ '^[0-9a-f]{64}$'),
  challenge_hmac text not null check (challenge_hmac ~ '^[0-9a-f]{64}$'),
  purpose text not null check (purpose in ('login', 'claim', 'reauth')),
  family_id uuid references public.families(id) on delete cascade,   -- для claim: какую книгу привязываем
  attempts int not null default 0 check (attempts between 0 and 5),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,                                                -- вошли, погашен новым кодом или исчерпаны попытки
  ip_hash text check (ip_hash ~ '^[0-9a-f]{64}$')
);
create index auth_codes_email_time on public.auth_codes (email_hmac, created_at desc);

create table public.auth_sessions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  device text check (length(device) <= 60),                           -- «iPhone · Safari»; полного User-Agent нет
  created_at timestamptz not null default now(),
  last_seen_at timestamptz,
  reauth_at timestamptz,                                              -- последний верный код: опасные действия — ≤ 10 мин
  expires_at timestamptz not null,                                    -- 30 дней, скользящая
  max_expires_at timestamptz not null,                                -- предел 180 дней от входа (Р10)
  revoked_at timestamptz
);
create unique index auth_sessions_token_hash on public.auth_sessions (token_hash);
create index auth_sessions_account on public.auth_sessions (account_id) where revoked_at is null;

-- Лимиты запросов (почта и IP): одна строка — одно событие. Чистка старше суток — задание реестра (issue в PR S1б).
create table public.auth_rate (
  id bigint generated always as identity primary key,
  scope text not null check (scope in ('code_email', 'code_ip', 'verify_ip')),
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create index auth_rate_scope_key_time on public.auth_rate (scope, key_hash, created_at desc);

-- ADR 0003 §3: роли в семье. Владелец один (частичный уникальный индекс) — две одновременные привязки не пройдут обе.
create table public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  invited_by uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (family_id, account_id)
);
create unique index family_members_one_owner on public.family_members (family_id) where role = 'owner';
create index family_members_account on public.family_members (account_id);

-- Когда у книги появился владелец: 14 дней всем, кто открывает её по ссылке, — баннер «Это не вы? Напишите нам» (Р8).
alter table public.families add column owner_claimed_at timestamptz;

alter table public.accounts enable row level security;
alter table public.auth_codes enable row level security;
alter table public.auth_sessions enable row level security;
alter table public.auth_rate enable row level security;
alter table public.family_members enable row level security;

grant all on table public.accounts to service_role;
grant all on table public.auth_codes to service_role;
grant all on table public.auth_sessions to service_role;
grant all on table public.auth_rate to service_role;
grant usage, select on sequence public.auth_rate_id_seq to service_role;
grant all on table public.family_members to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.accounts, public.auth_codes, public.auth_sessions, public.auth_rate, public.family_members
    from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
