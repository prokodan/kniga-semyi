-- Р3а (docs/v3/ROD.md §3, §9.1; флаг family_tree): скрепка «это один человек» между людьми двух книг. Сами книги не меняются:
-- скрепка — отдельная строка, снять её можно в любой момент. Только добавляет; ничего не переносит и не удаляет.
-- scope — пока только слой «семья» (книги одного владельца); другие слои добавит отдельная миграция, расширив проверку.
-- person_a < person_b — пара хранится один раз, порядок книг не важен. state rejected — «Нет, разные» или «Разъединить»:
-- автоматика такую пару больше не связывает и вопрос по ней не задаёт. origin auto — правила А, Б, В; manual — ответ владельца.
-- Без имён и текстов, только id. Удалили книгу или человека — скрепка уходит вместе с ними. Пишет только сервер (service_role).
create table if not exists public.person_links (
  id uuid primary key default gen_random_uuid(),
  scope text not null default 'family',
  family_a uuid not null references public.families(id) on delete cascade,
  person_a uuid not null references public.family_entities(id) on delete cascade,
  family_b uuid not null references public.families(id) on delete cascade,
  person_b uuid not null references public.family_entities(id) on delete cascade,
  origin text not null,
  state text not null default 'active',
  created_by uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint person_links_scope_check check (scope in ('family')),
  constraint person_links_origin_check check (origin in ('auto', 'manual')),
  constraint person_links_state_check check (state in ('active', 'rejected')),
  constraint person_links_books_check check (family_a <> family_b),
  constraint person_links_order_check check (person_a < person_b),
  constraint person_links_pair_key unique (scope, person_a, person_b)
);

create index if not exists person_links_family_a_idx on public.person_links (family_a);
create index if not exists person_links_family_b_idx on public.person_links (family_b);
create index if not exists person_links_person_b_idx on public.person_links (person_b);
create index if not exists person_links_created_by_idx on public.person_links (created_by) where created_by is not null;

grant all on table public.person_links to service_role;
alter table public.person_links enable row level security;
