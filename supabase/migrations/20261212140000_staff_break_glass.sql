-- А5-1 (решения Данила, ADR 3A 10.12; ADR 0003 §3, §5; флаг staff_v1, в Production выключен): сотрудники и break-glass.
-- Только добавляет таблицы. Принцип приватности №1: почты сотрудника открытым текстом нет — как у accounts:
--   email_hmac = HMAC-SHA256(AUTH_PEPPER, "email:" + почта) — та же функция, что accounts.email_hmac: сотрудник входит
--                обычным кодом на почту (lib/auth), админка узнаёт его по HMAC почты аккаунта;
--   email_enc  = AES-256-GCM (ACCOUNT_KEY, AAD — email_hmac) — только для маски «d•••@g•••.com» в списке сотрудников.

-- Сотрудники (глобальная часть, ADR 0003 §3): роль superadmin | support | lab | center. Строку не удаляем — active = false.
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  email_hmac text not null unique check (email_hmac ~ '^[0-9a-f]{64}$'),
  email_enc text not null check (email_enc like 'v1.%' and length(email_enc) <= 600),
  role text not null check (role in ('superadmin', 'support', 'lab', 'center')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by text not null,
  updated_at timestamptz not null default now(),
  updated_by text not null
);

-- Break-glass (ADR 0003 §5): запрос с причиной → подтверждение другим суперадмином (один суперадмин — сам, не раньше
-- not_before = запрос + 10 мин, тревога в бот) → доступ на 60 мин → закрытие вручную или по сроку. Только коды и id,
-- без ПД: номер обращения — латиница и цифры (lib/privacy/config TICKET_RE).
create table public.break_glass_grants (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null,
  requested_by uuid not null references public.staff(id),
  reason_code text not null check (reason_code in ('support_request', 'incident', 'legal', 'data_repair')),
  ticket text check (ticket is null or ticket ~ '^[A-Za-z0-9#/._-]{1,40}$'),
  requested_at timestamptz not null default now(),
  not_before timestamptz not null,
  approved_by uuid references public.staff(id),
  self_approved boolean not null default false,
  opened_at timestamptz,
  expires_at timestamptz,
  closed_at timestamptz,
  closed_by uuid references public.staff(id),
  close_reason text check (close_reason is null or close_reason in ('manual', 'expired', 'rejected', 'cancelled')),
  check (expires_at is null or (opened_at is not null and expires_at <= opened_at + interval '60 minutes'))
);
create index break_glass_open on public.break_glass_grants (requested_by, family_id) where closed_at is null;
create index break_glass_family on public.break_glass_grants (family_id, requested_at desc);

alter table public.staff enable row level security;
alter table public.break_glass_grants enable row level security;
grant all on table public.staff to service_role;
grant all on table public.break_glass_grants to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.staff from anon, authenticated;
  revoke all on table public.break_glass_grants from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
