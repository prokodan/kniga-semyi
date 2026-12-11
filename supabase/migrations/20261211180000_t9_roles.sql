-- Т9 (#1080, #1081; флаг accounts_v1): роли в книге — рассказчик (ссылка семьи), соавтор (приглашение по почте), владелец.
-- Только добавляет: колонку family_tokens.account_id (личная ссылка участника) и таблицу family_invites.
--
-- Принцип приватности №1: почты приглашённых открытым текстом нет — как у accounts:
--   email_hmac = HMAC-SHA256(AUTH_PEPPER, "email:" + почта) — поиск приглашения при входе приглашённого;
--   email_enc  = AES-256-GCM (ACCOUNT_KEY, AAD — email_hmac) — только для маски «d•••@g•••.com» в карточке книги;
--   code_hmac  = HMAC(AUTH_PEPPER, "invite:" + email_hmac + ":" + код) — код из письма открытым текстом не хранится.
-- В письме-приглашении нет ссылки с токеном семьи: только код и адрес входа (/account/invite).

-- #1081: личная ссылка участника (kind = 'member'): кабинет открывает книгу по ней, права — роль участника, а не ссылки семьи.
-- Токен выводится из id строки и перца (lib/db/token-core.ts, memberLinkToken), в базе — только хэш, как у остальных ссылок.
-- Участника убрали — его строки отзываются (revoked_at); аккаунт удалён — строки уходят каскадом.
alter table public.family_tokens add column account_id uuid references public.accounts(id) on delete cascade;
alter table public.family_tokens add constraint family_tokens_member_account check (kind <> 'member' or account_id is not null);
create index family_tokens_member_active on public.family_tokens (family_id, account_id) where kind = 'member' and revoked_at is null;

-- #1080: приглашение соавтора. Владелец (или соавтор) со свежим кодом вводит почту → письмо с кодом-приглашением →
-- приглашённый входит по своей почте и вводит код → family_members (role = editor). Срок — 7 дней, 5 неверных попыток.
create table public.family_invites (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  email_hmac text not null check (email_hmac ~ '^[0-9a-f]{64}$'),
  email_enc text not null check (email_enc like 'v1.%' and length(email_enc) <= 600),
  code_hmac text not null check (code_hmac ~ '^[0-9a-f]{64}$'),
  role text not null default 'editor' check (role in ('editor')),
  invited_by uuid references public.accounts(id) on delete set null,
  attempts int not null default 0 check (attempts between 0 and 5),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  accepted_by uuid references public.accounts(id) on delete set null,
  revoked_at timestamptz
);
create index family_invites_family_open on public.family_invites (family_id) where accepted_at is null and revoked_at is null;
create index family_invites_email_open on public.family_invites (email_hmac) where accepted_at is null and revoked_at is null;

alter table public.family_invites enable row level security;
grant all on table public.family_invites to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.family_invites from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
