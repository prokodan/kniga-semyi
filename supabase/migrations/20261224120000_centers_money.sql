-- Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8): прайс центров и связь «книга по ссылке общины». Только добавляет; данных семей не меняет.

-- Общий прайс центров: org_ref = 'centers'. Свой прайс центра — те же sku с org_ref = id центра, он главнее.
-- «От 30 книг в одном счёте» — отдельный sku, порог — min_qty. На публичных страницах этих цен нет.
insert into public.org_prices (org_ref, sku, amount_kzt, min_qty, valid_from, note) values
  ('centers', 'center.book',    11920,  1, '2026-12-05T00:00:00Z', 'центр: цифровая книга'),
  ('centers', 'center.book.30', 10430, 30, '2026-12-05T00:00:00Z', 'центр: цифровая книга, от 30 в одном счёте'),
  ('centers', 'center.print',   27900,  1, '2026-12-05T00:00:00Z', 'центр: печатная книга'),
  ('centers', 'center.set',     32900,  1, '2026-12-05T00:00:00Z', 'центр: печатная и аудиокнига'),
  ('centers', 'center.audio',    5520,  1, '2026-12-05T00:00:00Z', 'центр: аудиокнига отдельно')
on conflict do nothing;

-- Семья начала книгу по ссылке общины: скидка обещана этой книге и остаётся, даже если центр потом выключит ссылку.
-- Без внешнего ключа: книга может переехать в другой регион, где строк центра нет (lib/db/move/tables.ts).
alter table public.org_families add column link_id uuid;
create index org_families_link_idx on public.org_families (link_id) where link_id is not null;

-- Задание centers.charge раз в 5 минут ищет начатые книги без списания.
create index org_books_charge_idx on public.org_books (created_at) where first_chapter_at is null;
create index org_balance_log_link_idx on public.org_balance_log (link_id) where link_id is not null;
create index org_balance_log_book_idx on public.org_balance_log (org_book_id) where org_book_id is not null;
