-- Флаг name_spelling (чат U): слой написания имён при показе. Семья поправила имя человека / места в древе или словаре —
-- строка «было → стало» (русское и / или корейское написание). Глава, рассказ, разворот RU | KR, PDF и сказки
-- показываются с новым написанием без ИИ и без пересборки; тексты в stories / book_chapters / extras не меняются
-- (lib/spelling). Цепочки «А → Б, Б → В» схлопывает код при показе. Только добавляет: новая таблица + grant + RLS
-- (политик нет: сервер — service_role). До миграции код читает пусто — тексты как раньше.
create table if not exists public.family_spellings (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  -- запись словаря / человек древа; запись удалили — замена остаётся
  entity_id uuid references public.family_entities (id) on delete set null,
  from_ru text,
  to_ru text,
  from_ko text,
  to_ko text,
  -- names — словарь имён, tree — древо
  source text not null default 'names' check (source in ('names', 'tree')),
  created_at timestamptz not null default now(),
  constraint family_spellings_pair check ((from_ru is not null and to_ru is not null) or (from_ko is not null and to_ko is not null))
);
create index if not exists family_spellings_family_idx on public.family_spellings (family_id, created_at);
grant all on table public.family_spellings to service_role;
alter table public.family_spellings enable row level security;
