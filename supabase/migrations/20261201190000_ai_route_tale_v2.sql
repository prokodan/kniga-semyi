-- «Сказка 2.0» (docs/v2/TALES.md §4, флаг tales_v2, #470): шаг ИИ tale_v2 — аллегория на ~10 страниц с героями и моралью
-- (prompts/tale_v2.md). Только добавляет маршрут; таблиц нет. Порядок: Flash (сочиняет связный сюжет и держит структуру
-- ответа) → Flash-Lite → платный резерв; 35 с на попытку — функция живёт 60 с, и если Flash не успел, Flash-Lite ещё ответит. Должно совпадать с DEFAULT_ROUTES
-- в lib/ai/config.ts (config.test сверяет последнюю строку каждого шага).
insert into ai_routes (step, providers, timeout_ms) values
  ('tale_v2', '[{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 35000)
on conflict (step) do nothing;

-- В базе, где модели уже выбрал workflow ai-models (прод: gemini-3.6-flash / gemini-3.5-flash-lite), берём живые модели из
-- маршрута tale и ставим Flash (не Lite) первым: те же модели и квоты, другой порядок. Новая база — строка уже такая.
-- Повторный запуск ничего не меняет.
update ai_routes a
set providers = x.providers, updated_at = now()
from (
  select jsonb_agg(e order by case when e->>'provider' = 'gemini' and e->>'model' not like '%lite%' then 0 when e->>'provider' = 'gemini' then 1 else 2 end, i) as providers
  from ai_routes b, jsonb_array_elements(b.providers) with ordinality as t(e, i)
  where b.step = 'tale'
) x
where a.step = 'tale_v2'
  and x.providers is not null
  and a.providers is distinct from x.providers;
