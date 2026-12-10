-- А2д (флаг jobs_heavy, #1006): кабинет книги показывает «не получилось», а не «Собираем архив» без конца.
-- Только добавляет колонки: новых таблиц нет (grant и RLS у families уже есть).
--
-- families.export_failed_at — когда задание «Экспорт книги» окончательно не справилось (или книга больше предела архива).
-- families.export_failed_reason — код причины, без свободного текста (принцип приватности №1): too_big | failed.
--   Сбрасываются новым запросом экспорта и уборкой архива (lib/db/cabinet).

alter table public.families add column if not exists export_failed_at timestamptz;
alter table public.families add column if not exists export_failed_reason text check (export_failed_reason in ('too_big', 'failed'));
