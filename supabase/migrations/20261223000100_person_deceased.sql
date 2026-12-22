-- Р5а (docs/v3/ROD.md §10.8): отметка «умер, год неизвестен». Нет ни её, ни года смерти — человек считается живым, и правила показа
-- Роду берут его строже. Только добавляет; у всех, кто уже есть, отметки нет. Экрана пока нет, читает и пишет lib/db/rod.
alter table public.family_entities add column if not exists deceased boolean not null default false;
