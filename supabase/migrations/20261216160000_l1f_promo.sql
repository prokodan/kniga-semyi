-- Л1f (16.12, флаг promo_v1): промокоды. Только добавляет (и расширяет проверку orders.mode режимом promo).
-- Решения Данила 16.12 — docs/v3/PAYMENTS.md §11. Доступ — только сервер (lib/db/promo, Kysely), браузер в таблицы не ходит.
-- Приватность: кодов в открытом виде нет, кроме читаемого кода кампании (его и так раздают); у личных и подарочных — только
-- HMAC (AUTH_PEPPER); почта — тот же HMAC, что accounts.email_hmac; устройство и IP — хэши.

-- Кампания: тип, скидка, на что, срок, лимит и бюджет. kind: personal — личные одноразовые коды; campaign — один читаемый код
-- на много семей; gift — подарок 100 % на конкретный товар (gift_sku). slug — системные кампании (награда носителю, Н2).
create table if not exists public.promo_campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text unique check (slug ~ '^[a-z][a-z0-9_]{1,39}$'),
  kind text not null check (kind in ('personal', 'campaign', 'gift')),
  title text not null check (char_length(title) between 1 and 80),
  discount_kind text not null check (discount_kind in ('pct', 'kzt', 'free')),
  discount_value integer not null default 0 check (discount_value >= 0),
  -- на что действует: SKU или группы (book.digital, book.print, extra.lang, extra.tale2); пусто — на всё
  skus text[] not null default '{}',
  gift_sku text check (gift_sku ~ '^[a-z][a-z0-9_.]{1,59}$'),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  -- лимит использований одного кода по умолчанию (личный — 1, кампания — 50); null — без лимита
  max_uses integer check (max_uses > 0),
  budget_kzt integer check (budget_kzt >= 0),
  budget_used_kzt integer not null default 0 check (budget_used_kzt >= 0),
  first_purchase_only boolean not null default false,
  -- 100 % на печать — только отдельной галочкой в админке
  allow_free_print boolean not null default false,
  active boolean not null default true,
  created_by text not null default 'system' check (char_length(created_by) <= 80),
  created_at timestamptz not null default now(),
  check (discount_kind <> 'pct' or discount_value between 1 and 100),
  check (discount_kind <> 'kzt' or discount_value > 0),
  check (kind <> 'gift' or (discount_kind = 'free' and gift_sku is not null))
);

-- Код: HMAC кода (поиск), читаемый код — только у кампании, привязка к почте (HMAC), лимит и счётчик (броня + оплата).
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.promo_campaigns(id) on delete cascade,
  code_hash text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
  code_text text check (code_text ~ '^[A-Z0-9-]{4,24}$'),
  email_hash text check (email_hash ~ '^[0-9a-f]{64}$'),
  -- кому выдан системой (Н2: HMAC носителя) — «не чаще 1 кода в месяц»
  holder_hash text check (holder_hash ~ '^[0-9a-f]{16,64}$'),
  max_uses integer check (max_uses > 0),
  uses integer not null default 0 check (uses >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists promo_codes_campaign_idx on public.promo_codes (campaign_id, created_at desc);
create index if not exists promo_codes_holder_idx on public.promo_codes (holder_hash, created_at desc) where holder_hash is not null;

-- Активация: бронь на 30 минут (reserved) → оплачено (consumed) или погасла (released). Без внешних ключей на семью и заказ:
-- учёт кода и бюджета переживает удаление книги и переезд (lib/db/move/tables.ts → EXCLUDED).
create table if not exists public.promo_redemptions (
  id uuid primary key default gen_random_uuid(),
  code_id uuid not null references public.promo_codes(id) on delete cascade,
  campaign_id uuid not null references public.promo_campaigns(id) on delete cascade,
  family_id uuid not null,
  account_id uuid,
  order_id uuid,
  status text not null default 'reserved' check (status in ('reserved', 'consumed', 'released')),
  discount_kzt integer not null default 0 check (discount_kzt >= 0),
  device_hash text check (device_hash ~ '^[0-9a-f]{16,64}$'),
  ip_hash text check (ip_hash ~ '^[0-9a-f]{16,64}$'),
  reserved_at timestamptz not null default now(),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  released_at timestamptz
);

-- Один код кампании на семью и на аккаунт (живые брони и оплаченные)
create unique index if not exists promo_redemptions_family_uq on public.promo_redemptions (campaign_id, family_id) where status in ('reserved', 'consumed');
create unique index if not exists promo_redemptions_account_uq on public.promo_redemptions (campaign_id, account_id)
  where account_id is not null and status in ('reserved', 'consumed');
create index if not exists promo_redemptions_code_idx on public.promo_redemptions (code_id, status, expires_at);
create index if not exists promo_redemptions_order_idx on public.promo_redemptions (order_id) where order_id is not null;
create index if not exists promo_redemptions_device_idx on public.promo_redemptions (device_hash) where device_hash is not null;

-- Попытки ввода кода: перебор (5 неудач за 10 минут на аккаунт, устройство или IP) и всплеск неудач для тревоги. Без кодов.
create table if not exists public.promo_attempts (
  id bigint generated always as identity primary key,
  key_hash text not null check (key_hash ~ '^[0-9a-f]{16,64}$'),
  ok boolean not null,
  at timestamptz not null default now()
);

create index if not exists promo_attempts_key_idx on public.promo_attempts (key_hash, at desc);
create index if not exists promo_attempts_at_idx on public.promo_attempts (at desc);

grant all on table public.promo_campaigns to service_role;
grant all on table public.promo_codes to service_role;
grant all on table public.promo_redemptions to service_role;
grant all on table public.promo_attempts to service_role;
grant usage, select on sequence public.promo_attempts_id_seq to service_role;
alter table public.promo_campaigns enable row level security;
alter table public.promo_codes enable row level security;
alter table public.promo_redemptions enable row level security;
alter table public.promo_attempts enable row level security;

-- Заказ на 0 ₸ по промокоду — тем же путём, что оплата (orders + entitlements + чек), без провайдера: режим promo.
alter table public.orders drop constraint if exists orders_mode_check;
alter table public.orders add constraint orders_mode_check check (mode in ('demo', 'live', 'promo'));
