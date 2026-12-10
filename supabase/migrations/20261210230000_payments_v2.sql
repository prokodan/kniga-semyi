-- S1а (флаг payments_v2, решения Данила 10.12): заказы и оплата — архитектура настоящей оплаты на демо-провайдере.
-- Только добавляет: пять таблиц, индексы, grant service_role, RLS и начальный прайс по экономике 05.12.
-- demo_orders не трогаем: это история и путь без флага; перенос в entitlements — scripts/payments-backfill.ts (Р12).
-- Подробности — docs/v3/PAYMENTS.md. Принцип приватности №1: в этих таблицах нет имён, почт, телефонов и масок карт —
-- семья по id, плательщик — account_id (появится с входом, волна S; пока null).

-- Прайс: глобальная часть, без ПД. Строка = цена SKU в регионе с даты; смена цены — новая строка, а не update.
-- active = false — «скоро» или «подарок»: SKU виден в каталоге, но не продаётся (сервер отклонит).
create table if not exists public.prices (
  sku text not null check (sku ~ '^[a-z][a-z0-9_.]{1,59}$'),
  kind text not null check (kind in ('book', 'print', 'extra', 'subscription')),
  region text not null default '*',
  currency text not null default 'KZT',
  amount_kzt integer not null check (amount_kzt >= 0),
  active boolean not null default true,
  version text not null,
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  note text check (length(note) <= 200),
  primary key (sku, region, valid_from),
  check (valid_to is null or valid_to > valid_from)
);

-- Цены центров (#587, Р17 «а»): фиксированная цена SKU для организации со сроком. Таблицы orgs ещё нет (волна А5),
-- поэтому org_ref — короткий код центра («akcc»), не внешний ключ. Не публичный прайс: экран семьи его не показывает.
create table if not exists public.org_prices (
  org_ref text not null check (org_ref ~ '^[a-z][a-z0-9_]{1,29}$'),
  sku text not null,
  amount_kzt integer not null check (amount_kzt >= 0),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  note text check (length(note) <= 200),
  primary key (org_ref, sku, valid_from),
  check (valid_to is null or valid_to > valid_from)
);

-- Заказ. family_id без внешнего ключа (как access_log): платёжная запись переживает удаление семьи (Р16 — хранить
-- обезличенно). items — снимок позиций и цен на момент заказа: [{ sku, title, unitKzt, discountKzt, totalKzt, rule }].
-- Статусы: created → pending → paid → refunded; created / pending → failed | cancelled | expired.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  family_id uuid not null,
  account_id uuid,
  org_ref text,
  mode text not null default 'demo' check (mode in ('demo', 'live')),
  status text not null default 'created'
    check (status in ('created', 'pending', 'paid', 'failed', 'cancelled', 'expired', 'refunded')),
  items jsonb not null default '[]'::jsonb,
  amount_kzt integer not null check (amount_kzt >= 0),
  discount_kzt integer not null default 0 check (discount_kzt >= 0),
  currency text not null default 'KZT',
  price_version text not null,
  discount_rule text check (discount_rule ~ '^[a-z][a-z0-9_:]{1,39}$'),
  provider text not null check (provider ~ '^[a-z][a-z0-9_]{1,29}$'),
  provider_ref text check (length(provider_ref) <= 120),
  idempotency_key text not null check (length(idempotency_key) between 8 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  refunded_at timestamptz
);

create unique index if not exists orders_idempotency_key on public.orders (idempotency_key);
create unique index if not exists orders_provider_ref on public.orders (provider, provider_ref) where provider_ref is not null;
create index if not exists orders_family on public.orders (family_id, created_at desc);

-- Уведомления провайдера: каждое — один раз (unique). Сырое тело не храним (в нём бывают почта и маска карты) —
-- только поля ниже и хэш тела.
create table if not exists public.payment_events (
  id bigint generated always as identity primary key,
  provider text not null,
  event_id text not null check (length(event_id) between 1 and 120),
  order_id uuid,
  kind text not null check (kind in ('paid', 'failed', 'refunded')),
  amount_kzt integer,
  body_hash text not null check (length(body_hash) <= 64),
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);

create index if not exists payment_events_order on public.payment_events (order_id) where order_id is not null;

-- Права семьи — источник правды «что куплено» вместо «есть оплаченный demo_orders». Возврат ставит revoked_at.
-- source: order — оплаченный заказ; demo — перенос демо-семей; migration — перенос остальных (Р12 «подарить купленное»);
-- gift — подарок оператора; org — оплачено центром.
create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  sku text not null,
  source text not null check (source in ('order', 'gift', 'org', 'demo', 'migration')),
  order_id uuid references public.orders (id),
  granted_at timestamptz not null default now(),
  ends_at timestamptz,
  revoked_at timestamptz,
  revoke_reason text check (revoke_reason ~ '^[a-z][a-z_]{1,29}$'),
  unique (order_id, sku)
);

create index if not exists entitlements_family on public.entitlements (family_id);
create index if not exists entitlements_order on public.entitlements (order_id) where order_id is not null;

grant all on table public.prices to service_role;
grant all on table public.org_prices to service_role;
grant all on table public.orders to service_role;
grant usage, select on sequence public.orders_number_seq to service_role;
grant all on table public.payment_events to service_role;
grant usage, select on sequence public.payment_events_id_seq to service_role;
grant all on table public.entitlements to service_role;

alter table public.prices enable row level security;
alter table public.org_prices enable row level security;
alter table public.orders enable row level security;
alter table public.payment_events enable row level security;
alter table public.entitlements enable row level security;

-- Начальный прайс — экономика 05.12 (claude/06-economics-gtm.md §3), версия 2026-12-05. Зеркало — DEFAULT_PRICES в
-- lib/payments/catalog.ts (тест сверяет их с этой миграцией). «Скоро» и «подарок» — active = false.
insert into public.prices (sku, kind, amount_kzt, active, version, valid_from, note) values
  ('book.digital.short',    'book',         12900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'цифра «Короткая»'),
  ('book.digital.standard', 'book',         14900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'цифра «Стандарт»'),
  ('book.digital.full',     'book',         16900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'цифра «Полная»'),
  ('book.print.standard',   'print',        39900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'печать «Стандарт»'),
  ('book.print.gift',       'print',        59900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'печать «Полная / подарочная»'),
  ('extra.tale2',           'extra',         6900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'сказка'),
  ('extra.little_story',    'extra',            0, false, '2026-12-05', '2026-12-05T00:00:00Z', 'подарок: «История для самых маленьких»'),
  ('extra.lang',            'extra',         4900, true,  '2026-12-05', '2026-12-05T00:00:00Z', 'язык книги — как в коде, сверить (Р11)'),
  ('sub.family_plus.year',  'subscription',  9900, false, '2026-12-05', '2026-12-05T00:00:00Z', '«Семья+» — скоро, продаётся с 2028'),
  ('sub.family_plus.month', 'subscription',  1490, false, '2026-12-05', '2026-12-05T00:00:00Z', '«Семья+» помесячно — скоро, с 2028'),
  ('extra.copy',            'extra',        17900, false, '2026-12-05', '2026-12-05T00:00:00Z', 'скоро, сверить'),
  ('extra.video',           'extra',        14900, false, '2026-12-05', '2026-12-05T00:00:00Z', 'скоро, сверить'),
  ('extra.tree',            'extra',         9900, false, '2026-12-05', '2026-12-05T00:00:00Z', 'скоро, сверить'),
  ('extra.translation',     'extra',         4900, false, '2026-12-05', '2026-12-05T00:00:00Z', 'скоро, сверить'),
  ('extra.legacy',          'extra',        89900, false, '2026-12-05', '2026-12-05T00:00:00Z', 'скоро, сверить')
on conflict do nothing;

-- АКНЦ (B2B): печатная «Стандарт» с доставкой — не в публичном прайсе.
insert into public.org_prices (org_ref, sku, amount_kzt, valid_from, note) values
  ('akcc', 'book.print.standard', 27900, '2026-12-05T00:00:00Z', 'АКНЦ: печатная «Стандарт» с доставкой')
on conflict do nothing;
