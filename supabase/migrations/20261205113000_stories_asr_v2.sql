-- asr_v2 PR-0 «контракт» (чат A; флаг asr_v2 — режим «новая v2+»; правка общих файлов разрешена в задаче).
-- Две расшифровки: живая (быстрая, для диалога интервью) и книжная (вторая, сильнее моделью и контекстом, — для главы).
-- transcript_live — живая расшифровка, если книжная её заменила в stories.transcript; null — расшифровка одна (как сейчас);
-- asr_unsure — места книжной расшифровки, в которых модель не уверена: [{heard, suggestion, reason, sentence}], ≤ 5; null — нет.
-- Только добавляет колонки (null — как сейчас); новых таблиц нет: grant service_role и RLS у stories уже есть (db:check).
alter table public.stories add column if not exists transcript_live text;
alter table public.stories add column if not exists asr_unsure jsonb;

comment on column public.stories.transcript_live is
  'asr_v2: живая расшифровка (её слышал диалог интервью); stories.transcript — книжная. null — расшифровка одна';
comment on column public.stories.asr_unsure is
  'asr_v2: сомнительные места книжной расшифровки — [{heard, suggestion, reason, sentence}], не больше 5; null — нет';

-- Шаг ИИ transcribe_book — вторая расшифровка для книги: Gemini 3.6 Flash, запасной — Gemini 3.5 Flash-Lite.
-- 40 с на попытку: дольше конвейер не ждёт — остаётся живая расшифровка. Порядок моделей меняется в /admin/ai без выкладки.
-- Только добавляет строку ai_routes; имена моделей одни в новой базе, staging и проде. Повторный запуск ничего не меняет.
-- Должно совпадать с DEFAULT_ROUTES в lib/ai/config.ts (config.test сверяет, когда шаг появится в AI_STEPS).
insert into ai_routes (step, providers, timeout_ms) values
  ('transcribe_book', '[{"provider":"gemini","model":"gemini-3.6-flash"},{"provider":"gemini","model":"gemini-3.5-flash-lite"}]', 40000)
on conflict (step) do nothing;
