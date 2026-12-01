-- #498 (решение Данила 01.12, флаг book_assembler): сборка главы — Gemini Flash, оценщик «Связности» — gpt-5.4-mini.
-- eval #483: Flash-Lite переносил текст аккуратно (факты целы, «потеряно при сборке» = 0), но связывал слабо — оценщик
-- в большинстве глав писал «истории читаются как отдельные карточки». Оценщик — не та модель, что собирала (§3.5):
-- раньше собирал Flash-Lite и судил Flash, теперь собирает Flash и судит gpt-5.4-mini; модель сборки сборщик ещё и
-- исключает из маршрута оценщика сам (RunOptions.avoidModels) — на случай резерва.
--   assemble: Flash → Flash-Lite → платный резерв          judge: платный резерв (gpt-5.4-mini) → Flash → Flash-Lite
-- Только две строки ai_routes, таблиц не трогает; повторный запуск ничего не меняет. Без флага book_assembler шаг assemble
-- не вызывается, а judge в продукте зовёт только сборщик (eval голоса берёт из маршрута Flash-Lite сам — eval/store.ts).
-- Строки ниже должны совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет последнюю строку каждого шага).
insert into ai_routes (step, providers, timeout_ms) values
  ('assemble', '[{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 50000),
  ('judge', '[{"provider":"openai","model":"gpt-5.4-mini"},{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9}]', 40000)
on conflict (step) do update
  set providers = excluded.providers, timeout_ms = excluded.timeout_ms, updated_at = now()
  -- в базе с живыми моделями (ниже) имена моделей по умолчанию не пишем: gemini-2.5-* там уже могут быть сняты
  where not exists (select 1 from ai_routes b where b.step = 'back_translate' and jsonb_array_length(b.providers) > 0);

-- Живые модели (прод и staging: их выбрал workflow ai-models — gemini-3.6-flash / gemini-3.5-flash-lite / gpt-5.4-mini)
-- берём из маршрута back_translate (Flash → платный резерв → Flash-Lite) и ставим в порядке шага.
-- assemble: Gemini не-Lite (Flash) → Gemini Lite → остальные (OpenAI).
update ai_routes a
set providers = x.providers, timeout_ms = 50000, updated_at = now()
from (
  select jsonb_agg(e order by case when e->>'provider' = 'gemini' and e->>'model' not like '%lite%' then 0 when e->>'provider' = 'gemini' then 1 else 2 end, i) as providers
  from ai_routes b, jsonb_array_elements(b.providers) with ordinality as t(e, i)
  where b.step = 'back_translate'
) x
where a.step = 'assemble'
  and x.providers is not null
  and a.providers is distinct from x.providers;

-- judge: OpenAI (gpt-5.4-mini) → Gemini не-Lite (Flash) → Gemini Lite.
update ai_routes j
set providers = x.providers, timeout_ms = 40000, updated_at = now()
from (
  select jsonb_agg(e order by case when e->>'provider' = 'openai' then 0 when e->>'model' not like '%lite%' then 1 else 2 end, i) as providers
  from ai_routes b, jsonb_array_elements(b.providers) with ordinality as t(e, i)
  where b.step = 'back_translate'
) x
where j.step = 'judge'
  and x.providers is not null
  and j.providers is distinct from x.providers;
