-- Чат 2C-1 (решение Данила 07.12): регион семьи — страна, где живёт рассказчик (ISO 3166-1 alpha-2, например 'KZ';
-- 'ZZ' — «другое»). Только добавляет колонку: nullable, без умолчания — у прежних семей региона нет.
-- Регион пока только записывается (флаг family_region); новая таблица не создаётся, grant и RLS уже есть у families.
alter table public.families add column if not exists region text;
comment on column public.families.region is 'Страна рассказчика, ISO 3166-1 alpha-2 (KZ, RU, KG, UZ, KR); ZZ — другое; null — не указан';
