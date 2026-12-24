-- П1 (#1766, docs/v3/ROD.md §8.5, флаг rod_v1): кого исключили из Рода и какая семья это сделала. Вернуть исключённую может только сама
-- исключившая семья; остальным — отдельный Род. Имён, причин и текстов нет. Только добавляет; с выключенным флагом таблицу никто не читает.
--
-- family_id и by_family — без ссылки на families (как rod_parked): книга, уехавшая в другой регион, возвращается с тем же id, и пометка
-- должна её дождаться. Пометку исключившей книги, которую удалили, убирают правила Рода (lib/rod/state.ts, bookGone).
create table if not exists public.rod_exclusions (
  rod_id uuid not null references public.rods(id) on delete cascade,
  family_id uuid not null,
  account_id uuid references public.accounts(id) on delete set null,
  by_family uuid not null,
  created_at timestamptz not null default now(),
  primary key (rod_id, family_id),
  constraint rod_exclusions_books_check check (family_id <> by_family)
);
create index if not exists rod_exclusions_family_idx on public.rod_exclusions (family_id);
create index if not exists rod_exclusions_by_idx on public.rod_exclusions (by_family);
create index if not exists rod_exclusions_account_idx on public.rod_exclusions (account_id) where account_id is not null;

grant all on table public.rod_exclusions to service_role;
alter table public.rod_exclusions enable row level security;
