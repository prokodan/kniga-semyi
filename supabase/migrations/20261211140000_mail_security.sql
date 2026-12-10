-- S1в (чат S1в, #977, #978; флаг accounts_v1, в Production выключен): журнал отправки писем и смена почты аккаунта.
-- Только добавляет: две новые таблицы. Старые не меняются.
--
-- Принцип приватности №1. В mail_log нет текста письма, темы, кода, адреса и ответа почтового сервера (в нём бывает адрес):
--   to_hmac    = HMAC-SHA256(AUTH_PEPPER, "email:" + нормализованная почта) — тот же, что accounts.email_hmac;
--   error_code = короткий код («smtp-421», «timeout», «tls») — только цифры и латиница, без текста ответа сервера;
--   message_id = случайный Message-ID нашего письма (для сверки с журналом провайдера), без адреса.
-- В email_changes — только HMAC адресов и кодов и шифртекст нового адреса (AES-256-GCM, ключ ACCOUNT_KEY, как accounts.email_enc).

create table public.mail_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  template text not null check (template ~ '^[a-z_]{1,40}$'),
  to_hmac text not null check (to_hmac ~ '^[0-9a-f]{64}$'),
  driver text not null check (driver in ('smtp', 'http')),
  -- sent — сервер принял письмо; retry — временный отказ, будет повтор; rejected — адрес получателя отклонён насовсем;
  -- failed — не получилось и повторов не будет (попытки исчерпаны или отказ не из-за адреса); skipped — слать было некому / нечем
  status text not null check (status in ('sent', 'retry', 'rejected', 'failed', 'skipped')),
  attempt int not null default 1 check (attempt between 1 and 20),
  error_code text check (error_code ~ '^[a-z0-9._-]{1,24}$'),
  message_id text check (length(message_id) <= 80)
);
create index mail_log_created on public.mail_log (created_at);
create index mail_log_to_time on public.mail_log (to_hmac, created_at desc);

-- Смена почты аккаунта (код на старую и на новую, оба — в течение 10 минут). Одна открытая заявка на аккаунт.
create table public.email_changes (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  session_id uuid not null references public.auth_sessions(id) on delete cascade,   -- заявку подтверждает тот же браузер
  new_email_hmac text not null check (new_email_hmac ~ '^[0-9a-f]{64}$'),
  new_email_enc text not null check (new_email_enc like 'v1.%' and length(new_email_enc) <= 600),
  old_code_hmac text not null check (old_code_hmac ~ '^[0-9a-f]{64}$'),
  new_code_hmac text not null check (new_code_hmac ~ '^[0-9a-f]{64}$'),
  attempts int not null default 0 check (attempts between 0 and 5),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz                                                                -- сделано, заменена новой или исчерпаны попытки
);
create unique index email_changes_one_open on public.email_changes (account_id) where used_at is null;
create index email_changes_created on public.email_changes (created_at);

alter table public.mail_log enable row level security;
alter table public.email_changes enable row level security;

grant all on table public.mail_log to service_role;
grant usage, select on sequence public.mail_log_id_seq to service_role;
grant all on table public.email_changes to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.mail_log, public.email_changes from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
