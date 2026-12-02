-- #593 (решение Данила 02.12, флаг question_voice): все вопросы — синтезом; скорость — критерий выбора голоса. Только добавляет.
--  * маршрут tts: все модели кандидатов голоса (Gemini 3.8 Flash TTS, 3.8 Flash-Lite TTS, OpenAI gpt-4o-mini-tts, запасной
--    3.1). lib/voice зовёт только выбранную в /admin/voice модель — голоса не смешиваются.
--  * библиотека: фразы-ожидания («Так… сейчас спрошу дальше») — вид filler; отклики после ответа («Спасибо.», «Понимаю…»)
--    — вид ack; нейтральные мостики (если живой мостик модели не успел за 8 с) — вид neutral.
--  * замер: фраза-ожидание прозвучала или нет; нейтральный мостик вместо живого; время до самого вопроса (первый звук — wait_ms).

insert into ai_routes (step, providers, timeout_ms) values
  ('tts', '[{"provider":"gemini","model":"gemini-3.8-flash-tts"},{"provider":"gemini","model":"gemini-3.8-flash-lite-tts"},{"provider":"openai","model":"gpt-4o-mini-tts"},{"provider":"gemini","model":"gemini-3.1-flash-tts-preview"}]', 25000)
on conflict (step) do update set providers = excluded.providers, updated_at = now();

alter table public.voice_library drop constraint if exists voice_library_kind_check;
alter table public.voice_library add constraint voice_library_kind_check check (kind in ('question', 'bridge', 'reask', 'gentle', 'filler', 'ack', 'neutral'));

alter table public.voice_events add column if not exists filler boolean not null default false;
-- мс от показа вопроса до звука самого вопроса (без фразы-ожидания); wait_ms — до первого звука вообще
alter table public.voice_events add column if not exists total_ms int;
-- живой мостик модели не успел за 8 с — прозвучал нейтральный из библиотеки
alter table public.voice_events add column if not exists bridge_neutral boolean not null default false;
