-- А2 (#1553, флаг audiobook_v1): дневной бюджет синтеза дорожки A «Книга вслух» (диктор, Vertex TTS).
-- Одна строка на сутки UTC: сколько потрачено (оценка по токенам маршрута tts), сколько вызовов и символов текста,
-- когда ушла тревога «80 % бюджета» (ровно одна в сутки). Без id семей, текстов и голосов — только числа.
-- Ведётся в базе региона по умолчанию (eu): Vertex — один на сервис, бюджет общий для всех семей.
create table public.audiobook_tts_days (
  day date primary key,
  spent_usd numeric(12, 4) not null default 0 check (spent_usd >= 0),
  calls integer not null default 0 check (calls >= 0),
  chars integer not null default 0 check (chars >= 0),
  -- тревога в бот при 80 % дневного лимита: ставится один раз (update … where alerted_at is null)
  alerted_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.audiobook_tts_days enable row level security;
grant all on table public.audiobook_tts_days to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.audiobook_tts_days from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
