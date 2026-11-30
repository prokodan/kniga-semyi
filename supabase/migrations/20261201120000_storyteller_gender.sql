-- #415 (решения 01.12): пол рассказчика — для подписей книги («её / его голосом»), вопроса про армию (#425) и сказок (#405).
-- Пишет /start (поле «Укажите пол рассказчика», флаг storyteller_gender) и синхронизируется с family_entities.gender
-- рассказчика (древо, #235). Пусто — пол берётся из сущности рассказчика, иначе по формам глаголов в русских ответах
-- («родилась / родился», lib/book/narrator.ts), иначе подписи нейтральные. Только добавляет колонку.
alter table public.storytellers add column if not exists gender text check (gender in ('f', 'm'));
-- AGENTS.md: RLS явно (в staging нет event trigger ensure_rls, #420); у storytellers уже включён — повтор ничего не меняет.
alter table public.storytellers enable row level security;
