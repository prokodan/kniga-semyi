-- #614 «Сказка 2.0», вариант Б (флаг tales_v2): шаг ИИ tale_plan — план сказки до текста (prompts/tale_plan.md):
-- герои-звери, одна цель, 3 препятствия, 10 шагов-страниц с историей-опорой, мораль. План проверяет код
-- (lib/tale/plan.ts), текст пишет tale_v2 строго по плану. Только добавляет маршрут; таблиц нет.
-- Порядок и время — как у tale_v2: Flash → Flash-Lite → платный резерв, 35 с на попытку (план и текст — разные шаги
-- задания, каждый в своей функции с лимитом 60 с). Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts
-- (config.test сверяет последнюю строку каждого шага).
insert into ai_routes (step, providers, timeout_ms) values
  ('tale_plan', '[{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 35000)
on conflict (step) do nothing;

-- В базе с живыми моделями (прод и staging: gemini-3.6-flash → gemini-3.5-flash-lite → gpt-5.4-mini) — те же модели,
-- квоты и порядок, что у tale_v2: план и текст сказки пишет одна и та же модель. Новая база — строка уже такая.
-- Повторный запуск ничего не меняет.
update ai_routes a
set providers = b.providers, updated_at = now()
from ai_routes b
where a.step = 'tale_plan'
  and b.step = 'tale_v2'
  and jsonb_array_length(b.providers) > 0
  and a.providers is distinct from b.providers;
