-- Л3 (12.12, флаг accounts_v1): тест семей АКНЦ 13.12. Только добавляет.
--
-- org_families — книга создана по ссылке-приглашению центра (/start?center=<код>). Одна строка на книгу; код центра —
-- короткий ref («akcc»), как org_prices.org_ref (таблицы orgs ещё нет). Кабинет центра читает только число книг (без имён).
-- Удаление семьи удаляет связь (каскад).
create table if not exists public.org_families (
  family_id uuid primary key references public.families(id) on delete cascade,
  org_ref text not null check (org_ref ~ '^[a-z][a-z0-9_]{1,29}$'),
  created_at timestamptz not null default now()
);

create index if not exists org_families_org_idx on public.org_families (org_ref, created_at);

grant all on table public.org_families to service_role;
alter table public.org_families enable row level security;

-- feedback — «Сообщить о проблеме» со страниц книги, записи и кабинета. Обезличено: вместо семьи — 8 знаков id книги
-- (family_short, без внешнего ключа: строка переживает удаление книги и не выдаёт её), страница, вид проблемы, устройство и
-- браузер коротко (без полного User-Agent), текст семьи — до 1000 знаков (только в админке «Операции», в бот не уходит).
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  family_short text check (family_short ~ '^[0-9a-f]{8}$'),
  page text not null check (page in ('book', 'record', 'cabinet')),
  kind text not null check (kind in ('record', 'open', 'pay', 'other')),
  message text not null default '' check (char_length(message) <= 1000),
  device text not null default '' check (char_length(device) <= 80),
  created_at timestamptz not null default now()
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);

grant all on table public.feedback to service_role;
alter table public.feedback enable row level security;
