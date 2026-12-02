-- #572 (флаг question_voice): озвучка вопросов интервью одним тёплым голосом — студийная библиотека (Б) + живой синтез (Г),
-- произношение имён и мест. Только добавляет: маршруты ИИ tts / pronounce, бакет voice, четыре таблицы. Словарь семьи
-- (family_entities) не трогаем — произношение хранится отдельно (family_word_voice), словарь читается только на чтение.

-- ---------- Маршруты ИИ (должны совпадать с DEFAULT_ROUTES в lib/ai/config.ts — config.test) ----------
insert into ai_routes (step, providers, timeout_ms) values
  ('tts', '[{"provider":"gemini","model":"gemini-3.8-flash-tts"},{"provider":"gemini","model":"gemini-3.1-flash-tts-preview"}]', 25000)
on conflict (step) do nothing;

insert into ai_routes (step, providers, timeout_ms) values
  ('pronounce', '[{"provider":"gemini","model":"gemini-2.5-flash-lite","daily_limit":500,"threshold":0.9},{"provider":"gemini","model":"gemini-2.5-flash","daily_limit":20,"threshold":0.9},{"provider":"openai","model":"gpt-5.4-mini"}]', 15000)
on conflict (step) do nothing;

-- В базе с живыми моделями (прод и staging: gemini-3.5-flash-lite / gemini-3.6-flash / gpt-5.4-mini) — те же модели и квоты,
-- что у completeness (дешёвый короткий шаг). Повторный запуск ничего не меняет.
update ai_routes a
set providers = b.providers, updated_at = now()
from ai_routes b
where a.step = 'pronounce'
  and b.step = 'completeness'
  and jsonb_array_length(b.providers) > 0
  and a.providers is distinct from b.providers;

-- ---------- Хранилище аудио (приватное; клиенту — подписанные ссылки на час) ----------
insert into storage.buckets (id, name, public)
values ('voice', 'voice', false)
on conflict (id) do nothing;

-- ---------- Настройки голоса: выбор Данила в /admin/voice (не в коде) ----------
-- key 'voice' → { "voice": "Sulafat", "style": "тепло, неспешно…" }
create table if not exists public.voice_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant all on table public.voice_settings to service_role;
alter table public.voice_settings enable row level security;

-- ---------- Синтезированные фразы: кэш по хэшу «текст + голос + стиль + модель (+ дубль)» ----------
-- Повтор той же фразы тем же голосом не стоит денег: файл voice/<hash>.wav уже в бакете.
-- status: pending — синтез идёт (другой запрос ждёт его, а не синтезирует второй раз), ready, failed.
create table if not exists public.voice_clips (
  hash text primary key,
  kind text not null check (kind in ('library', 'live', 'audition', 'word')),
  -- что на экране / в банке
  text text not null,
  -- что ушло в синтез (с формой произношения имён и мест)
  synth_text text not null,
  voice text not null,
  style text not null default '',
  -- модель, под которую посчитан хэш (первая в маршруте tts), и та, что на самом деле ответила
  model text not null,
  used_model text,
  take int not null default 0,
  path text,
  mime text,
  bytes int,
  duration_ms int,
  status text not null default 'pending' check (status in ('pending', 'ready', 'failed')),
  error text,
  family_id uuid references public.families(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists voice_clips_family_idx on public.voice_clips (family_id) where family_id is not null;
create index if not exists voice_clips_kind_idx on public.voice_clips (kind, created_at desc);
grant all on table public.voice_clips to service_role;
alter table public.voice_clips enable row level security;

-- ---------- Студийная библиотека: фраза банка × голос → 3 дубля, выбранный дубль ----------
-- spec_key — хэш «голос + стиль + модель»: сменили голос — своя библиотека, старая остаётся (можно вернуться).
create table if not exists public.voice_library (
  text_key text not null,
  spec_key text not null,
  text text not null,
  -- question — вопрос банка, bridge — фраза-мостик движка, reask — стандартный переспрос, gentle — бережная приписка
  kind text not null check (kind in ('question', 'bridge', 'reask', 'gentle')),
  ref text,
  -- хэши voice_clips трёх дублей текущего раунда; «синтезировать заново» — следующий раунд (новые хэши)
  takes text[] not null default '{}',
  round int not null default 0,
  -- какой дубль играет продукт (0–2); не выбран — первый
  chosen int check (chosen between 0 and 2),
  updated_at timestamptz not null default now(),
  primary key (text_key, spec_key)
);
grant all on table public.voice_library to service_role;
alter table public.voice_library enable row level security;

-- ---------- Как произносить слова словаря семьи (люди, места) ----------
-- source: rule — правило по буквам (ү→у…), ai — ударение шагом pronounce, manual — поправили в /admin/voice
-- (автоматика manual не перезаписывает). На экране — исходное написание, в синтез — say.
create table if not exists public.family_word_voice (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  word text not null,
  word_key text not null,
  lang text not null default 'ru',
  say text not null,
  source text not null default 'rule' check (source in ('rule', 'ai', 'manual')),
  updated_at timestamptz not null default now(),
  unique (family_id, lang, word_key)
);
grant all on table public.family_word_voice to service_role;
alter table public.family_word_voice enable row level security;
