-- Ц9 (флаг centers_v1, docs/v3/CENTERS.md §10.2): «Записать его историю» из древа — человек встаёт в список «Ждём сегодня», а строка
-- помнит, из какой книги и кого записывают. Книга появится и отложится с баланса, когда рассказчик скажет «да» на планшете.
-- Только добавляет; данных семей не меняет. RLS и права у org_elders уже стоят (20261224010000_centers.sql).
alter table public.org_elders
  add column parent_id uuid references public.org_books (id) on delete set null,
  add column parent_person uuid,
  add column birth_year integer check (birth_year is null or birth_year between 1850 and 2100);
create index org_elders_parent_idx on public.org_elders (parent_id) where parent_id is not null;
