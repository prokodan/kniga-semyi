-- #711 (эпик #677, флаг multi_topic; правка общих файлов разрешена Данилом): шаг ИИ touch — разметка длинного ответа
-- рассказчика по всем главам отдельным вызовом (prompts/touch.md), параллельно с проверкой полноты. Модель сильнее
-- Flash-Lite: Gemini 3.6 Flash, запасная — gpt-5.4-mini (замер 03.12 на kim-talker — PR #724). Flash-Lite в маршруте нет
-- нарочно — его разметку даёт completeness. Порядок моделей меняется в /admin/ai без выкладки.
-- Только добавляет строку ai_routes, таблиц нет; имена моделей одни в новой базе, staging и проде.
-- Повторный запуск ничего не меняет. Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет).
insert into ai_routes (step, providers, timeout_ms) values
  ('touch', '[{"provider":"gemini","model":"gemini-3.6-flash"},{"provider":"openai","model":"gpt-5.4-mini"}]', 10000)
on conflict (step) do nothing;
