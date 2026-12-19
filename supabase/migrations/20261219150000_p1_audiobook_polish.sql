-- П1 (#1611, флаг audiobook_v1): полишинг аудиокниги перед включением. Только добавляем колонки, новых таблиц нет.
--   audiobooks.added_at — когда в аудиокнигу добавились главы после апгрейда версии книги (#1602): семья видит
--     «В аудиокнигу добавились главы»; возврат доплаты главы убирает и отметку снимает (null).
--   audiobook_tts_days.provider_alerted_at — тревога «бюджет провайдера исчерпан» (#1596): одна в сутки UTC, только числа.
alter table public.audiobooks add column if not exists added_at timestamptz;
alter table public.audiobook_tts_days add column if not exists provider_alerted_at timestamptz;
