-- Д8b (#1263, флаг family_recipe_v2; правка общих файлов — по задаче Данила): шаг ИИ recipe_extract — карточка «Рецепта
-- семьи» из ответов блока «Рецепт семьи» (prompts/recipe.extract.md). Дешёвая модель, как у сборщика: Gemini Flash-Lite
-- первым, Flash — резерв, потом платный резерв gpt-5.4-mini. Ответ проверяет код (слово не из рассказа → карточки нет).
-- Имена моделей — живые (как у touch и polish). Порядок моделей меняется в /admin/ai без выкладки.
-- Только добавляет строку ai_routes, таблиц нет. Повторный запуск ничего не меняет.
-- Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет).
insert into ai_routes (step, providers, timeout_ms) values
  ('recipe_extract', '[{"provider":"gemini","model":"gemini-3.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"gemini","model":"gemini-3.6-flash","daily_limit":20,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 20000)
on conflict (step) do nothing;
