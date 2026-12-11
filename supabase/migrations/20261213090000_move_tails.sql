-- А6-2 (решения Данила 11.12 по #1114, ADR 0001 §3–§4, docs/REGIONS.md §4.2): хвосты переезда семьи. Только добавляет.
-- Пишет lib/regions/move и lib/regions/peer, всё за флагом regions_v1. Без ПД: id, HMAC, коды регионов, время.

-- 1) Объединение аккаунтов при переезде (#1114 п. 2): почта переехавшего участника уже есть в регионе-приёмнике (тот же
--    email_hmac) — это тот же человек: строки книги ссылаются на его аккаунт приёмника, но роль в книге действует только
--    после подтверждения кодом (первый верный код этого аккаунта в регионе-приёмнике снимает отметку).
alter table public.family_members add column if not exists merge_pending_at timestamptz;
comment on column public.family_members.merge_pending_at is
  'А6-2: участник пришёл переездом книги и объединён с аккаунтом этого региона по почте — роль действует после подтверждения кодом (null — действует).';

--    Какие аккаунты приёмника были до переезда (объединены по почте): уборка копии (сбой, откат) их не удаляет.
--    { "<id аккаунта источника>": "<id аккаунта приёмника>" } — только id.
alter table public.family_moves add column if not exists merged_accounts jsonb not null default '{}'::jsonb;
comment on column public.family_moves.merged_accounts is 'А6-2: аккаунты, объединённые по почте с аккаунтом приёмника (id источника → id приёмника), без ПД.';

-- 2) Номер заказа с префиксом региона (#1114 п. 3): регион, где выдан номер. null — выдан в eu до А6-2 (eu). Номер заказа
--    = «<ПРЕФИКС>-<number>» (KZ1-…); при переезде регион номера не меняется — номера разных регионов не встречаются.
alter table public.orders add column if not exists number_region text check (number_region is null or number_region ~ '^[a-z][a-z0-9]{1,15}$');
comment on column public.orders.number_region is 'А6-2: регион, выдавший номер заказа (префикс KZ1-…); null — eu до А6-2.';
create unique index if not exists orders_region_number_uidx on public.orders (number_region, number) where number_region is not null;

-- 3) Глобальный индекс связей «плательщик → книги» (#1114 п. 4): книги одного плательщика («вторая книга −20 %») в разных
--    регионах. Ключ группы — HMAC(TOKEN_PEPPER, "payer:" + id семьи-плательщика): кто плательщик — по индексу не видно.
--    Глобальная часть (стек eu); в регионах таблица есть, но пустая — миграции одни на все регионы.
create table if not exists public.payer_index (
  family_id uuid primary key,
  payer_hmac text not null check (payer_hmac ~ '^[0-9a-f]{64}$'),
  region text not null check (region ~ '^[a-z][a-z0-9]{1,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.payer_index is 'А6-2: книги одного плательщика по регионам (глобальная, без ПД: id семьи, HMAC группы, регион).';
create index if not exists payer_index_payer_idx on public.payer_index (payer_hmac);
grant all on table public.payer_index to service_role;
alter table public.payer_index enable row level security;

-- выкладка региона читает индекс плательщиков той же ролью, что и остальные индексы (#1068: только select)
grant select on table public.payer_index to region_index_reader;
drop policy if exists region_index_reader_select on public.payer_index;
create policy region_index_reader_select on public.payer_index for select to region_index_reader using (true);

do $do$
begin
  revoke all on table public.payer_index from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
