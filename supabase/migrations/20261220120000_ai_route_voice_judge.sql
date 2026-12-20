-- Г4 (#1634; правка общих файлов разрешена Данилом): шаг ИИ voice_judge — «звучит как носитель» 1–5 для дубля БИБЛИОТЕКИ
-- озвучки (аудио на вход, prompts/voice_judge.md). Gemini 3.6 Flash (не Lite) — единственный: у OpenAI в роутере нет чат-модели
-- с аудио на входе, а Flash-Lite — другая шкала. Без daily_limit: оценка библиотеки — тысячи коротких клипов.
-- Порядок моделей меняется в /admin/ai без выкладки.
-- Только добавляет строку ai_routes, таблиц нет. Повторный запуск ничего не меняет.
-- Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет).
insert into ai_routes (step, providers, timeout_ms) values
  ('voice_judge', '[{"provider":"gemini","model":"gemini-3.6-flash"}]', 30000)
on conflict (step) do nothing;
