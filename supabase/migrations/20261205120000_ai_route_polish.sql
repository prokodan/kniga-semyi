-- Чат D (флаг chapter_polish; правка общих файлов — по задаче Данила): шаг ИИ polish — «литературная запись» главы
-- после сборки и показа главой, до перевода (prompts/polish.md). Модель сильнее сборки: Gemini 3.6 Flash, запасная —
-- gpt-5.4-mini. Судья фактов — шаг judge (маршрут прежний), без модели, которая редактировала (avoidModels в коде).
-- Порядок моделей меняется в /admin/ai без выкладки.
-- Только добавляет строку ai_routes, таблиц нет. Повторный запуск ничего не меняет.
-- Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет).
insert into ai_routes (step, providers, timeout_ms) values
  ('polish', '[{"provider":"gemini","model":"gemini-3.6-flash"},{"provider":"openai","model":"gpt-5.4-mini"}]', 50000)
on conflict (step) do nothing;
