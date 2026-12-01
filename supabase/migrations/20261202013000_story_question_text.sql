-- #485 (флаг book_assembler): формулировка вопроса, который реально прозвучал в интервью по костяку («А чем занималась
-- ваша мама, Күләш-апа?», уточнение вместо вопроса заново #486). Пишет движок интервью при записи основного ответа;
-- читают edit v2 и проверка полноты отложенного уточнения. null — вопрос банка по stories.question_id, как раньше.
-- Только добавляет колонку: grant service_role и RLS у таблицы stories уже есть (db:check).
alter table public.stories add column if not exists question_text text;

comment on column public.stories.question_text is
  '#485: формулировка вопроса, прозвучавшая в интервью (флаг book_assembler); null — текст банка по question_id';
