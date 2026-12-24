-- А2 (флаг centers_v1, docs/v3/CENTERS.md §7.4): книга, отвязанная до первой главы, списывается с баланса только после первой главы.
-- После отвязки центр книгу не знает (family_id = null), поэтому заданию списания остаётся служебная ссылка. Её читают только списание
-- (lib/db/centers/money) и удаление книги; в списки центра (BOOK_COLS) она не входит и гаснет, как только книга списана или удалена.
-- Только добавляет; данных семей не меняет. RLS и права у org_books уже стоят (20261224010000_centers.sql).
alter table public.org_books
  add column charge_family_id uuid references public.families (id) on delete set null,
  add constraint org_books_charge_family_check check (charge_family_id is null or family_id is null);
create unique index org_books_charge_family_idx on public.org_books (charge_family_id) where charge_family_id is not null;
