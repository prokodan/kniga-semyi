-- Т4 (#997; флаг payments_v2): «вторая книга −20 %» для нового рассказчика. Книга для ещё одного родственника — это новая
-- семья (/start?from=<ссылка семьи-плательщика>); эта таблица помнит, чья она, чтобы цена считала книги плательщика
-- (CartInput.payerBooks, lib/payments/service.ts). Только добавляет; одна строка на семью.
-- family_id — новая семья, payer_family_id — семья, ссылкой которой её создали. Без имён и текстов; удаление любой из семей
-- (delete-families) удаляет и связь. Пишет только сервер (service_role), и только при включённом payments_v2.
create table if not exists public.family_payers (
  family_id uuid primary key references public.families(id) on delete cascade,
  payer_family_id uuid not null references public.families(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (family_id <> payer_family_id)
);

create index if not exists family_payers_payer_idx on public.family_payers (payer_family_id);

grant all on table public.family_payers to service_role;
alter table public.family_payers enable row level security;
