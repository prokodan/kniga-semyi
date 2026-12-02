-- #478 (контур качества B, флаг quality_loop): шаг ИИ quality_bank_check — оценщик «живая речь» для текстов банка
-- (prompts/quality_bank_check.md): звучит ли текст как устный рассказ пожилого человека, 1–5 + причина, < 4 — брак.
-- Только добавляет маршрут; таблиц нет. Дёшево: Flash-Lite → Flash → платный резерв, 20 с. Должно совпадать с
-- DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет последнюю строку каждого шага).
insert into ai_routes (step, providers, timeout_ms) values
  ('quality_bank_check', '[{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 20000)
on conflict (step) do nothing;

-- В базе с живыми моделями (прод и staging: gemini-3.5-flash-lite / gemini-3.6-flash / gpt-5.4-mini) — те же модели и
-- квоты, что у completeness (дешёвый короткий шаг; так же заведён pronounce, #572). Новая база — строка уже такая.
-- Повторный запуск ничего не меняет.
update ai_routes a
set providers = b.providers, updated_at = now()
from ai_routes b
where a.step = 'quality_bank_check'
  and b.step = 'completeness'
  and jsonb_array_length(b.providers) > 0
  and a.providers is distinct from b.providers;
