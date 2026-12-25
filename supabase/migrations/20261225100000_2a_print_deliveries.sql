-- 2А (#1910; флаг payments_v2): кому и куда отправить печатную книгу семьи. Только добавляет: одна новая таблица.
--
-- print_deliveries — строка на заказ печати. Имя получателя, телефон и адрес — одним шифртекстом delivery_enc
--   (lib/payments/delivery-server.ts: ключ семьи, без него — ключ аккаунтов региона; открытого текста в базе не бывает).
--   Отдельная таблица, а не колонка orders: заказы остаются после удаления семьи (без ПД), а адрес уходит вместе с ней.
-- Строку удаляет: отметка оператора «Вручена»; сверка оплат — через 30 дней после «Отправлено семье» и через сутки после того,
--   как заказ закрыт без печати (отмена, отказ, истёк, возврат); удаление семьи — каскадом.
-- Доступ — только сервер (service_role); политик нет.

create table if not exists public.print_deliveries (
  order_id uuid primary key references public.orders(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  delivery_enc text not null check (char_length(delivery_enc) between 1 and 6000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists print_deliveries_family on public.print_deliveries (family_id);

grant all on table public.print_deliveries to service_role;
alter table public.print_deliveries enable row level security;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.print_deliveries from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
