-- А1б (ADR 0002 §6, ARCH_PLAN волна А1б): ссылки семей — только хэшем. Принцип приватности №1: families.access_token
-- хранился открытым текстом — копия базы давала вход в любую семью.
--
-- token_hash = HMAC-SHA256(TOKEN_PEPPER, токен) в hex (lib/db/token-core.ts); перец — только в Vercel Env и GitHub Secrets.
-- kind: family — ссылка семьи (один токен на /f, /record, /book, /checkout, /extras, /consent, /chapter?token=);
--       kiosk  — ссылка, которую повторно показывают киоск и кабинет центра (токен выводится из id строки и перца).
-- Отзыв — revoked_at (строка остаётся: старая ссылка показывает «ссылка устарела», а не «не найдена»).
--
-- Перенос старых ссылок — workflow family-tokens (scripts/family-tokens.ts): шаг 1 пишет хэши, шаг 2 обнуляет
-- families.access_token. Для этого колонка становится необязательной; сама колонка и её default остаются (миграции
-- только добавляют; default нужен коду до А1б при откате выкладки — новая семья у него получит рабочую ссылку).

create table public.family_tokens (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  kind text not null default 'family' check (kind ~ '^[a-z][a-z_]{1,19}$'),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  last_used_at timestamptz
);
create unique index family_tokens_token_hash on public.family_tokens (token_hash);
create index family_tokens_family_active on public.family_tokens (family_id, kind) where revoked_at is null;

alter table public.family_tokens enable row level security;
grant all on table public.family_tokens to service_role;
-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.family_tokens from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;

-- Шаг 2 переноса обнуляет открытый токен; новые семьи в режиме хэша пишут null.
alter table public.families alter column access_token drop not null;
