-- Т12 #1126 (флаг payments_v2): частичный возврат заказа (docs/v3/PAYMENTS.md §2, §4.2).
-- Только добавляет: статус partially_refunded, сумма возвращённого orders.refunded_kzt и таблица refunds (одна строка = одна
-- попытка возврата у провайдера). Новых функций под rpc, заданий pg_cron и триггеров нет (счётчики долга ADR 0001 не растут).
--
-- • orders.refunded_kzt — сумма ЗАВЕРШЁННЫХ возвратов (refunds.status = 'done'); orders.status:
--     paid → partially_refunded (0 < refunded_kzt < amount_kzt, права остаются) → refunded (refunded_kzt = amount_kzt, права сняты).
-- • refunds: requested — возврат начат (сумма «зарезервирована»), done — деньги ушли, failed — провайдер отказал.
--   provider_refund_id уникален в пределах заказа (повтор уведомления / повтор вызова не удваивает возврат).
-- • Принцип приватности №1: в refunds только сумма, код причины и «кто» (actor_kind:actor_id, как в access_log) — без имён и текстов.

alter table public.orders add column if not exists refunded_kzt integer not null default 0 check (refunded_kzt >= 0);
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('created', 'pending', 'paid', 'failed', 'cancelled', 'expired', 'refunded', 'partially_refunded'));
alter table public.orders drop constraint if exists orders_refunded_within_amount;
alter table public.orders add constraint orders_refunded_within_amount check (refunded_kzt <= amount_kzt);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id),
  amount_kzt integer not null check (amount_kzt > 0),
  reason_code text not null check (reason_code ~ '^[a-z][a-z_]{1,29}$'),
  status text not null default 'requested' check (status in ('requested', 'done', 'failed')),
  provider_refund_id text check (length(provider_refund_id) <= 120),
  requested_by text not null check (length(requested_by) <= 80),
  created_at timestamptz not null default now(),
  done_at timestamptz
);

create index if not exists refunds_order on public.refunds (order_id, created_at);
create unique index if not exists refunds_provider_refund on public.refunds (order_id, provider_refund_id) where provider_refund_id is not null;

grant all on table public.refunds to service_role;
alter table public.refunds enable row level security;
