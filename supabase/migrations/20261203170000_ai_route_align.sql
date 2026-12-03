-- #677 C.5 (флаг multi_topic, вторая очередь; правка общих файлов разрешена Данилом): шаг ИИ align — метки слов в аудио
-- рассказа, чтобы плеер главы играл перенесённый кусок с секунды начала до секунды конца. OpenAI whisper-1 (verbose_json,
-- слова; $0,006 / мин), только для историй с перенесёнными кусками; ответ кэшируется по аудио (ai_cache).
-- Только добавляет строку ai_routes, таблиц нет; имя модели OpenAI одно в новой базе, staging и проде.
-- Повторный запуск ничего не меняет. Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет).
insert into ai_routes (step, providers, timeout_ms) values
  ('align', '[{"provider":"openai","model":"whisper-1"}]', 50000)
on conflict (step) do nothing;
