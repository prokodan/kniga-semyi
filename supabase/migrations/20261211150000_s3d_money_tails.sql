-- S3d (флаг payments_v2): хвосты денег.
-- Только добавляет колонки и индекс к orders и пересоздаёт bot_family_milestones (create or replace — права остаются).
-- Новых таблиц, функций под rpc и заданий pg_cron нет (счётчики долга ADR 0001 не растут).
--
-- 1) #1013 «одно списание»: orders.open_key — ключ товара открытого заказа («book:main», «book:<рассказчик>», «extra.tale2»,
--    «extra.lang.kk»). Частичный уникальный индекс: у семьи не больше одного ОТКРЫТОГО (created / pending) заказа на товар —
--    две вкладки, двойной клик на границе минуты и два экземпляра сервера получают один заказ. Закрытые заказы
--    (paid, failed, expired, cancelled, refunded) индекс не держит. Старые строки — open_key = null (индекс их не видит).
-- 2) #1015 / #1005 статус печати: orders.print_stage — что сделал оператор после оплаты печати: sent_to_print (передано в
--    типографию) → shipped (отправлено). Статус «черновик» и «оплачено» — это orders.status (created/pending и paid).
--    После передачи в типографию возврат печати и удаление книги владельцем запрещены (Р13; lib/payments, lib/jobs/cabinet).
-- 3) #985 / #1000: вехи «оплачено» и «PDF» воронки бота из orders — только живые платежи (mode = 'live'); демо-заказы
--    в воронку и выручку не идут (PAYMENTS.md §3.4). Старый путь demo_orders и «стена» (paywall_at) — как были.
-- Принцип приватности №1: в новых колонках только коды и время — без имён, почт и текстов.

alter table public.orders add column if not exists open_key text check (open_key ~ '^[a-z][a-z0-9_.:+-]{1,119}$');
alter table public.orders add column if not exists print_stage text check (print_stage in ('sent_to_print', 'shipped'));
alter table public.orders add column if not exists print_stage_at timestamptz;
create unique index if not exists orders_open_key on public.orders (family_id, open_key)
  where open_key is not null and status in ('created', 'pending');
create index if not exists orders_print_stage on public.orders (print_stage) where print_stage is not null;

create or replace function public.bot_family_milestones(p_now timestamptz default now())
returns table (
  family_id uuid, source text, archive_consent boolean, created_at timestamptz,
  consent_at timestamptz, first_story_at timestamptz, roots_at timestamptz, paywall_at timestamptz, paid_at timestamptz,
  recorded_at timestamptz, pdf_at timestamptz, last_activity_at timestamptz
)
language sql stable security definer set search_path = '' as $fn$
  select
    f.id,
    f.source::text,
    f.archive_consent,
    f.created_at,
    least(
      (select min(c.created_at) from public.family_consents c where c.family_id = f.id),
      (select min(s.consent_at) from public.storytellers s where s.family_id = f.id)),
    (select min(st.created_at) from public.stories st
      where st.family_id = f.id and st.parent_story_id is null and st.status::text not in ('skipped')),
    coalesce(
      (select min(bc.created_at) from public.book_chapters bc
        where bc.family_id = f.id and bc.block = 'roots' and bc.status = 'ready'),
      case when not exists (select 1 from public.book_chapters bc where bc.family_id = f.id) then
        (select min(st.updated_at) from public.stories st
          where st.family_id = f.id and st.block = 'roots' and st.status::text = 'ready') end),
    least(
      (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'paywall_shown'),
      (select min(o.created_at) from public.demo_orders o where o.family_id = f.id),
      (select min(o.created_at) from public.orders o where o.family_id = f.id and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(o.items) = 'array' then o.items else '[]'::jsonb end) i where i ->> 'sku' like 'book.%'))),
    least(
      (select min(coalesce(o.paid_at, o.created_at)) from public.demo_orders o
        where o.family_id = f.id and o.status::text = 'paid_demo' and o.product in ('digital', 'print')),
      (select min(coalesce(o.paid_at, o.created_at)) from public.orders o
        where o.family_id = f.id and o.status = 'paid' and o.mode = 'live' and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(o.items) = 'array' then o.items else '[]'::jsonb end) i where i ->> 'sku' like 'book.%'))),
    (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'book_recorded'),
    least(
      (select min(b.built_at) from public.books b where b.family_id = f.id and b.status::text = 'ready'),
      (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'pdf_opened'),
      (select min(coalesce(o.paid_at, o.created_at)) from public.demo_orders o
        where o.family_id = f.id and o.status::text = 'paid_demo' and o.product = 'print'),
      (select min(coalesce(o.paid_at, o.created_at)) from public.orders o
        where o.family_id = f.id and o.status = 'paid' and o.mode = 'live' and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(o.items) = 'array' then o.items else '[]'::jsonb end) i where i ->> 'sku' like 'book.print.%'))),
    greatest(
      (select max(st.created_at) from public.stories st where st.family_id = f.id),
      (select max(se.started_at) from public.sessions se where se.family_id = f.id))
  from public.families f
  where not f.is_demo and f.created_at <= p_now
$fn$;
