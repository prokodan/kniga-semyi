-- #457 (флаг family_tree): место рождения человека древа — вписывает семья на листе человека
-- («Где родились»); уходит в «Записать историю …» (/start?birthPlace=) и в карточку PDF-древа. Только добавляет.
alter table public.family_entities add column if not exists birth_place text;
