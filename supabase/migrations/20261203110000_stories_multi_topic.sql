-- #677 «Один ответ — несколько историй» (флаги multi_topic, long_record), PR-0 «контракт».
-- touched — какие пункты костяка вне своего вопроса задел ответ (`touched` проверки полноты; пишет интервью, M1);
-- fragments — куски ответа о других главах для сборщика и секунды аудио (M2);
-- audio_parts — части записи до 20 минут, по 5 минут (M4).
-- Только добавляет колонки (null — как сейчас); новых таблиц нет: grant service_role и RLS у stories уже есть (db:check).
alter table public.stories add column if not exists touched jsonb;
alter table public.stories add column if not exists fragments jsonb;
alter table public.stories add column if not exists audio_parts jsonb;

comment on column public.stories.touched is
  '#677 (флаг multi_topic): пункты костяка вне своего вопроса, задетые ответом — [{item, questionId?, level, missing, cue, quote}]; null — нет разметки';
comment on column public.stories.fragments is
  '#677 C (флаг multi_topic): куски рассказа о других главах для сборщика и секунды аудио; null — кусков нет';
comment on column public.stories.audio_parts is
  '#677 D (флаг long_record): части записи до 20 минут; null — запись одним файлом';
