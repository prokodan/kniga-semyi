-- #532 (флаги little_story / tales_v2, решения Данила 01.12): доступ семьи к сказке и одна перегенерация.
--   kind little — «История для самых маленьких»: подарок, когда книга записана целиком (source = 'gift'), или доп «Сказка
--                 для внуков», оплаченный вместе с книгой (source = 'order');
--   kind tale2  — «Сказка 2.0»: отдельная демо-покупка (source = 'purchase', order_id — строка demo_orders product = 'tale2').
-- rewrites_left — сколько раз можно «Написать заново» (текст + картинки) после первой сказки: 1, больше не даём.
-- Только добавляет таблицу; строки сказок — как были (extras type 'tale' / 'tale2').
create table if not exists public.tale_access (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  kind text not null check (kind in ('little', 'tale2')),
  source text not null check (source in ('gift', 'order', 'purchase')),
  order_id uuid references public.demo_orders(id) on delete set null,
  rewrites_left int not null default 1 check (rewrites_left >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (family_id, kind)
);
create trigger tale_access_updated_at before update on public.tale_access for each row execute function set_updated_at();
alter table public.tale_access enable row level security;
grant all on table public.tale_access to service_role;
