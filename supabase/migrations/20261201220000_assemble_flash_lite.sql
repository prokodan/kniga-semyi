-- #524 (решение Данила 01.12, вечер; флаг book_assembler): сборка главы — снова Flash-Lite первым, Flash — резерв.
-- eval #524 (run 46693528862, оценщик gpt-5.4-mini, 10 личностей, 40 глав): Flash-Lite 2,90 · GPT-5.4 2,81 · в #511 Flash
-- лучше Flash-Lite на 0,08 — всё внутри шума оценщика ±0,25; доля отклонённых одинаковая. Flash-Lite дешевле (глава $0,0043
-- против $0,0083 у Flash, с 01.01.2027 — против $0,015), быстрее укладывается в 50 с и с дневным лимитом 500 против 20.
--   assemble: Flash-Lite → Flash → платный резерв (gpt-5.4-mini)        judge — без изменений (gpt-5.4-mini → Flash → Flash-Lite)
-- Оценщик по-прежнему не та модель, что собирала (RunOptions.avoidModels). Только строка ai_routes, таблиц не трогает;
-- повторный запуск ничего не меняет. Строка insert должна совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test).
insert into ai_routes (step, providers, timeout_ms) values
  ('assemble', '[{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 50000)
on conflict (step) do update
  set providers = excluded.providers, timeout_ms = excluded.timeout_ms, updated_at = now()
  -- в базе с живыми моделями (ниже) имена моделей по умолчанию не пишем: gemini-2.5-* там уже могут быть сняты
  where not exists (select 1 from ai_routes b where b.step = 'back_translate' and jsonb_array_length(b.providers) > 0);

-- Живые модели (прод и staging: gemini-3.6-flash / gemini-3.5-flash-lite / gpt-5.4-mini) — из маршрута back_translate,
-- в порядке шага: Gemini Lite → Gemini не-Lite (Flash) → остальные (OpenAI).
update ai_routes a
set providers = x.providers, timeout_ms = 50000, updated_at = now()
from (
  select jsonb_agg(e order by case when e->>'provider' = 'gemini' and e->>'model' like '%lite%' then 0 when e->>'provider' = 'gemini' then 1 else 2 end, i) as providers
  from ai_routes b, jsonb_array_elements(b.providers) with ordinality as t(e, i)
  where b.step = 'back_translate'
) x
where a.step = 'assemble'
  and x.providers is not null
  and a.providers is distinct from x.providers;
