-- А2 (#1666, #1667; флаг account_nav, в Production выключен): хвосты аккаунта. Только добавляет.
--
-- 1. #1666: лимит повторной отправки чека из «Покупок» — две новые области в auth_rate (ключ — HMAC id заказа / аккаунта):
--    receipt_order — не чаще раза в 10 минут на заказ, receipt_account — не больше 5 в сутки на аккаунт. Только расширяет
--    ограничение значений; строки не трогает (как 20261212130000_auth_rate_host_ip.sql).
alter table public.auth_rate drop constraint if exists auth_rate_scope_check;
alter table public.auth_rate
  add constraint auth_rate_scope_check check (scope in ('code_email', 'code_ip', 'verify_ip', 'host_ip', 'receipt_order', 'receipt_account'));

-- 2. #1667 (решение Данила 20.12): передача владения книгой самим владельцем. Владелец выбирает соавтора и подтверждает свежим
--    кодом → получателю письмо со ссылкой → получатель, войдя своим аккаунтом, подтверждает → он владелец, прежний — соавтор.
--    Не подтвердил за 7 дней — передача отменена. Одна открытая передача на книгу.
--    Почты и имён здесь нет: только id аккаунтов. Ссылка из письма — только HMAC (token_hmac), открытого токена в базе нет.
create table public.owner_transfers (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  from_account uuid not null references public.accounts(id) on delete cascade,
  to_account uuid not null references public.accounts(id) on delete cascade,
  token_hmac text not null unique check (token_hmac ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text check (cancel_reason in ('owner', 'expired', 'replaced', 'gone')),
  check (from_account <> to_account)
);
create unique index owner_transfers_one_open on public.owner_transfers (family_id) where confirmed_at is null and cancelled_at is null;
create index owner_transfers_to_open on public.owner_transfers (to_account) where confirmed_at is null and cancelled_at is null;

alter table public.owner_transfers enable row level security;
grant all on table public.owner_transfers to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.owner_transfers from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
