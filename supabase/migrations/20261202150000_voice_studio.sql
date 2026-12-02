-- #572 продолжение (флаг question_voice): озвучка «как студийная запись». Только добавляет.
--  * бакет voice-public: итоговые MP3 библиотеки и проб голосов (тексты банка, без данных семьи); имя файла — хэш
--    «текст + голос + стиль + модель + дубль», файл не меняется → постоянная ссылка и HTTP-кэш на год. Живой синтез
--    (уточнения, имена семьи) — по-прежнему в приватном voice, по подписанной ссылке.
--  * voice_clips: оригинал провайдера (WAV) отдельно от итогового MP3, версия обработки звука, цифры обработки.
--  * voice_events: замер «прозвучало синтезом / голосом браузера» (цель ≥ 95 % синтезом) — /admin/voice.

insert into storage.buckets (id, name, public)
values ('voice-public', 'voice-public', true)
on conflict (id) do nothing;

alter table public.voice_clips add column if not exists public boolean not null default false;
alter table public.voice_clips add column if not exists orig_path text;
-- 0 — сырой WAV до обработки (файлы из 20261202120000); lib/voice/audio.ts → AUDIO_VERSION
alter table public.voice_clips add column if not exists audio_version int not null default 0;
-- громкость до / после (LUFS), пик, срезанная тишина, частота, битрейт
alter table public.voice_clips add column if not exists audio jsonb;
create index if not exists voice_clips_stale_idx on public.voice_clips (audio_version) where status = 'ready';

create table if not exists public.voice_events (
  id uuid primary key default gen_random_uuid(),
  family_id uuid references public.families(id) on delete cascade,
  -- synth — прозвучал файл хорошего голоса; browser — запасной голос браузера
  outcome text not null check (outcome in ('synth', 'browser')),
  -- library — весь вопрос из библиотеки; live — живой синтез; mixed — мостик из библиотеки + живое
  kind text not null check (kind in ('library', 'live', 'mixed')),
  -- сколько ждали звука с момента показа вопроса, мс
  wait_ms int,
  -- почему голос браузера: timeout (синтез не готов за 4 с), failed (синтез упал), network (файл не скачался)
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists voice_events_created_idx on public.voice_events (created_at desc);
grant all on table public.voice_events to service_role;
alter table public.voice_events enable row level security;
