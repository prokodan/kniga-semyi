-- #420: RLS у family_entities (#102) и family_relations (#235, древо) — явно, как у остальных таблиц public.
-- Почему базы разошлись: миграции 20261125100000_family_entities и 20261127210000_family_tree не включали RLS.
-- В проде его включил сам Supabase — там есть event trigger `ensure_rls` (функция rls_auto_enable: RLS каждой новой
-- таблице public), а в проекте staging (создан 27.11) такого триггера нет → таблицы остались без RLS и с anon-ключом
-- читались и менялись. Сервер ходит через service_role — он RLS обходит, поведение сайта не меняется.
-- Идемпотентно: в проде RLS уже включён — повторное enable ничего не меняет; политик не добавляем (как у всех таблиц).
alter table if exists public.family_entities enable row level security;
alter table if exists public.family_relations enable row level security;
