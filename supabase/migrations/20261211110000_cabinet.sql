-- S2d (флаг accounts_v1): кабинет книги — удаление с отменой 7 дней, экспорт архива, заявка на возврат.
-- Только добавляет колонки и индексы: новых таблиц нет (grant и RLS у families и orders уже есть).
--
-- families.deletion_scheduled_at — когда запрошено удаление (владельцем из кабинета или оператором по обращению). Пока
--   оно задано, ссылка семьи не открывает книгу (тёплый экран «книга удаляется»), владелец может отменить; через 7 дней
--   задание families.deletion_due (lib/jobs) удаляет семью тем же ядром, что scripts/delete-families.ts.
-- families.deletion_by — кто запросил: owner | operator (без id и имён: id — в access_log).
-- families.export_* — последний архив «Экспорт книги»: когда запрошен, когда готов (файл — books/<id>/export/…).
-- orders.refund_requested_at / refund_request_reason — заявка семьи «Запросить возврат»; деньги возвращает оператор в /admin.
--   Причина — код без свободного текста (принцип приватности №1).

alter table public.families add column if not exists deletion_scheduled_at timestamptz;
alter table public.families add column if not exists deletion_by text check (deletion_by in ('owner', 'operator'));
alter table public.families add column if not exists export_requested_at timestamptz;
alter table public.families add column if not exists export_ready_at timestamptz;
create index if not exists families_deletion_scheduled on public.families (deletion_scheduled_at) where deletion_scheduled_at is not null;

alter table public.orders add column if not exists refund_requested_at timestamptz;
alter table public.orders add column if not exists refund_request_reason text check (refund_request_reason ~ '^[a-z][a-z_]{1,29}$');
create index if not exists orders_refund_requested on public.orders (refund_requested_at) where refund_requested_at is not null;
