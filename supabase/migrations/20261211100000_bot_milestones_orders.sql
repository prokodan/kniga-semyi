-- Т4 (#996; флаг: не нужен — багфикс метрики; orders заполняется только при payments_v2): конверсия «Корни готовы → оплачено»
-- (paywall_conv) и вехи воронки бота считались только по demo_orders. Теперь веха оплаты, стены и PDF берётся ещё и из orders
-- (новые заказы S1а / Т3; перенос demo_orders — payments-backfill — даёт те же времена, берём раннее из двух).
--   paid_at    — первый оплаченный заказ с книгой (позиция book.*; доп-язык, подписка и прочее — не книга); возврат не считается
--   paywall_at — первый заказ с книгой любого статуса (как demo_orders: семья дошла до оплаты)
--   pdf_at     — + оплаченная печать (book.print.*)
-- Только пересоздаёт bot_family_milestones (create or replace — права и зависимые функции остаются); новых таблиц, функций
-- и rpc-вызовов нет (счётчик долга ADR 0001 не растёт). Пока orders пуста (payments_v2 выключен),
-- результат прежний. Демо-семьи по-прежнему исключены (where not f.is_demo). Только агрегаты, без имён и id.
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
        where o.family_id = f.id and o.status = 'paid' and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(o.items) = 'array' then o.items else '[]'::jsonb end) i where i ->> 'sku' like 'book.%'))),
    (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'book_recorded'),
    least(
      (select min(b.built_at) from public.books b where b.family_id = f.id and b.status::text = 'ready'),
      (select min(e.created_at) from public.product_events e where e.family_id = f.id and e.kind = 'pdf_opened'),
      (select min(coalesce(o.paid_at, o.created_at)) from public.demo_orders o
        where o.family_id = f.id and o.status::text = 'paid_demo' and o.product = 'print'),
      (select min(coalesce(o.paid_at, o.created_at)) from public.orders o
        where o.family_id = f.id and o.status = 'paid' and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(o.items) = 'array' then o.items else '[]'::jsonb end) i where i ->> 'sku' like 'book.print.%'))),
    greatest(
      (select max(st.created_at) from public.stories st where st.family_id = f.id),
      (select max(se.started_at) from public.sessions se where se.family_id = f.id))
  from public.families f
  where not f.is_demo and f.created_at <= p_now
$fn$;
