-- #632 (решение Данила 03.12, флаг question_voice): озвучка через Vertex AI. Только добавляет / обновляет настройки ИИ.
--  * провайдер vertex — Google Vertex AI по сервисному аккаунту (GOOGLE_VERTEX_CREDENTIALS, GOOGLE_VERTEX_PROJECT в Vercel).
--    Платный, свой бюджет: $2 в день / $10 в месяц (вся библиотека фраз ≈ $0,4). Строка уже есть — не трогаем.
--  * маршрут tts: первой — та же модель gemini-3.8-flash-tts через vertex. У ключа AI Studio (Tier 1) суточный лимит —
--    100 запросов к модели TTS, библиотека (≈ 320 дублей) в него не влезает; у проекта Vertex такого потолка нет (проба
--    03.12: 130 вызовов подряд без отказа). Модель и голос те же — хэши готовых клипов не меняются. Vertex не настроен,
--    упал или остывает — роутер идёт дальше: тот же голос через ключ Gemini API, как до этой миграции.

insert into ai_providers (provider, enabled, paid, daily_budget_usd, monthly_budget_usd, cooldown_minutes) values
  ('vertex', true, true, 2, 10, 10)
on conflict (provider) do nothing;

insert into ai_routes (step, providers, timeout_ms) values
  ('tts', '[{"provider":"vertex","model":"gemini-3.8-flash-tts"},{"provider":"gemini","model":"gemini-3.8-flash-tts"},{"provider":"gemini","model":"gemini-3.8-flash-lite-tts"},{"provider":"openai","model":"gpt-4o-mini-tts"},{"provider":"gemini","model":"gemini-3.1-flash-tts-preview"}]', 25000)
on conflict (step) do update set providers = excluded.providers, updated_at = now();
