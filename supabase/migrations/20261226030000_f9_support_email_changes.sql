-- Ф9 (#2042; флаг support_email_change, в Production выключен): поддержка меняет почту, к которой у человека нет доступа.
-- Только добавляет таблицу. Отдельно от email_changes: та заявка живёт сутки (auth.cleanup), требует входа и двух кодов.
-- Порядок: сотрудник начал → письмо на прежний адрес («Это не я») и код со ссылкой на новый → человек ввёл код → второй
-- сотрудник подтвердил → прошло 24 часа → почта сменилась. Проверки ниже — последний рубеж: не пройдут, даже если ошибётся код.
-- Принцип приватности №1: адресов, кодов и ссылок открытым текстом нет — HMAC (AUTH_PEPPER) и шифртекст (ACCOUNT_KEY).
create table public.support_email_changes (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  old_email_hmac text not null check (old_email_hmac ~ '^[0-9a-f]{64}$'),
  new_email_hmac text not null check (new_email_hmac ~ '^[0-9a-f]{64}$'),
  new_email_enc text not null check (new_email_enc like 'v1.%' and length(new_email_enc) <= 600),
  -- письмо на новый адрес: секрет ссылки и код; новое письмо гасит прежние
  confirm_hmac text not null unique check (confirm_hmac ~ '^[0-9a-f]{64}$'),
  code_hmac text not null check (code_hmac ~ '^[0-9a-f]{64}$'),
  attempts int not null default 0 check (attempts between 0 and 5),
  sends int not null default 1 check (sends between 1 and 5),
  code_sent_at timestamptz not null,
  -- письмо на прежний адрес: секрет ссылки «Это не я»
  cancel_hmac text not null unique check (cancel_hmac ~ '^[0-9a-f]{64}$'),
  old_notice text not null default 'pending' check (old_notice in ('pending', 'sent', 'rejected')),
  -- как сотрудник проверил, что книга этого человека: код из списка и номер обращения, без слов о человеке
  basis text not null check (basis ~ '^[a-z][a-z_]{1,29}$'),
  ticket text check (ticket is null or ticket ~ '^[A-Za-z0-9#/._-]{1,40}$'),
  requested_by uuid not null references public.staff(id),
  requested_at timestamptz not null,
  not_before timestamptz not null,
  expires_at timestamptz not null,
  code_ok_at timestamptz,
  approved_by uuid references public.staff(id),
  approved_at timestamptz,
  applied_at timestamptz,
  closed_at timestamptz,
  close_reason text check (close_reason is null or close_reason in ('owner', 'staff', 'expired', 'taken', 'changed', 'mail_failed')),
  constraint support_email_changes_two_staff check (approved_by is null or approved_by <> requested_by),
  constraint support_email_changes_new_address check (new_email_hmac <> old_email_hmac),
  constraint support_email_changes_wait check (not_before >= requested_at + interval '24 hours' and expires_at > not_before),
  constraint support_email_changes_approved check ((approved_at is null) = (approved_by is null) and (approved_at is null or code_ok_at is not null)),
  constraint support_email_changes_closed check ((closed_at is null) = (close_reason is null)),
  constraint support_email_changes_applied check (
    applied_at is null
    or (closed_at is null and code_ok_at is not null and approved_at is not null and old_notice <> 'pending' and applied_at >= not_before)
  )
);
-- одна открытая заявка на аккаунт
create unique index support_email_changes_one_open on public.support_email_changes (account_id) where applied_at is null and closed_at is null;
create index support_email_changes_recent on public.support_email_changes (requested_at desc);
create index support_email_changes_by_staff on public.support_email_changes (requested_by, requested_at desc);

alter table public.support_email_changes enable row level security;
grant all on table public.support_email_changes to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.support_email_changes from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
