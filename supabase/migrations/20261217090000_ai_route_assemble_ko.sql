-- Л3b (#1332, решение Данила 16.12; флаг book_any_lang): маршрут модели по языку для сборки главы. Корейской главе на языке
-- рассказа — Flash первым (eval «Языки двумя путями», eval/baseline/lang-paths.md: Flash-Lite на ko потерял факт эталона, Flash —
-- нет; +$0.02 на книгу ради точности). kk, en, uk — без строки: общий маршрут assemble (Flash-Lite первым), как сейчас.
-- Роутер (lib/ai/router.ts, LANG_ROUTED_STEPS) для входа с lang берёт строку ai_routes `<шаг>:<язык>`, за ней — модели общего
-- маршрута, которых в ней нет. Строки нет / выключена — общий маршрут. Порядок моделей меняется в /admin/ai без выкладки.
-- Только добавляет строку ai_routes, таблиц и колонок нет. Повторный запуск ничего не меняет (on conflict do nothing).

-- Живые модели: из маршрута assemble этой базы, Gemini не-Lite (Flash) первым → Gemini Lite → остальные (OpenAI).
insert into ai_routes (step, providers, timeout_ms)
select 'assemble:ko',
       (select jsonb_agg(e order by case when e->>'provider' = 'gemini' and e->>'model' not like '%lite%' then 0 when e->>'provider' = 'gemini' then 1 else 2 end, i)
          from jsonb_array_elements(a.providers) with ordinality as t(e, i)),
       a.timeout_ms
from ai_routes a
where a.step = 'assemble' and jsonb_array_length(a.providers) > 0
on conflict (step) do nothing;

-- Новая база без строки assemble (маршрут из lib/ai/config.ts): Flash → Flash-Lite → платный резерв, живые имена.
insert into ai_routes (step, providers, timeout_ms) values
  ('assemble:ko', '[{"provider":"gemini","model":"gemini-3.6-flash","daily_limit":20,"threshold":0.9},{"provider":"gemini","model":"gemini-3.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 50000)
on conflict (step) do nothing;
