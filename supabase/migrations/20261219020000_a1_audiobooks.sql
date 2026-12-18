-- А1 (#1519, флаг audiobook_v1, решения Данила 18–19.12): аудиокнига — две дорожки одного товара.
--   B «Голос рассказчика» — живые ответы рассказчика целиком, перед каждым — вопрос клипом библиотеки; язык — язык рассказа.
--   A «Книга вслух»       — диктор читает текст книги по главам на купленном языке книги (синтез — А2).
-- Одна строка = одна дорожка на одном языке. Миграция только добавляет. Принцип приватности №1: в строке — ни имён, ни текстов
-- (главы — номера, id разделов, длительности и пути файлов); сами файлы — в бакете audio в папке семьи
-- `<семья>/audiobook/<язык>/<a|b>/…` и шифруются ключом семьи (files_enc, ADR 0002), как остальные медиа.
--
-- Статусы: awaiting_payment → awaiting_confirm (только A: семья подтверждает текст, имена и платную переозвучку) → queued →
-- building → ready | failed. B после покупки сразу queued (подтверждение не нужно).
create table public.audiobooks (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  lang text not null check (lang ~ '^[a-z]{2}$'),
  track text not null check (track in ('A', 'B')),
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment', 'awaiting_confirm', 'queued', 'building', 'ready', 'failed')),
  -- голос: A — голос диктора (фиксируется на книгу и не меняется), B — голос клипов вопросов библиотеки
  voice text check (voice is null or voice ~ '^[A-Za-z0-9_.:-]{1,60}$'),
  -- версия книги на момент сборки (главы — по ней); null — семья без версии (8 глав разделов)
  edition text check (edition is null or edition in ('short', 'standard', 'full')),
  -- A: когда семья нажала «Всё верно — начать озвучку»; без него синтез A не стартует
  confirmed_at timestamptz,
  -- главы: [{ n, id, blocks[], segments, done, duration_sec, m4a, mp3 }] — номера, id разделов, числа и пути в папке семьи
  chapters jsonb not null default '[]'::jsonb check (jsonb_typeof(chapters) = 'array'),
  chapters_total integer not null default 0 check (chapters_total between 0 and 50),
  chapters_done integer not null default 0 check (chapters_done between 0 and 50),
  duration_sec integer check (duration_sec is null or duration_sec >= 0),
  -- сколько раз оплачена переозвучка A (А4: extra.audiobook.redo.<язык>); первичная озвучка — 0
  redo_count integer not null default 0 check (redo_count >= 0),
  attempts integer not null default 0 check (attempts >= 0),
  error text check (error is null or char_length(error) <= 200),
  ready_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (family_id, track, lang)
);
create index audiobooks_active on public.audiobooks (status, updated_at) where status in ('queued', 'building');

alter table public.audiobooks enable row level security;
grant all on table public.audiobooks to service_role;

-- В Supabase у anon / authenticated есть права по умолчанию на новые таблицы public — снимаем (в PGlite этих ролей нет)
do $do$
begin
  revoke all on table public.audiobooks from anon, authenticated;
exception when undefined_object then
  null;
end
$do$;
