-- Р5д (docs/v3/ROD.md §13, флаг rod_v1): владелец отключил подсказки «Уточните…» от чужой семьи. family_id — чья книга не принимает,
-- from_family — от кого. Имён и текстов нет. Только добавляет; с выключенным флагом таблицу никто не читает.
create table if not exists public.rod_hint_blocks (
  family_id uuid not null references public.families(id) on delete cascade,
  from_family uuid not null references public.families(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (family_id, from_family),
  constraint rod_hint_blocks_books_check check (family_id <> from_family)
);
create index if not exists rod_hint_blocks_from_idx on public.rod_hint_blocks (from_family);

grant all on table public.rod_hint_blocks to service_role;
alter table public.rod_hint_blocks enable row level security;
