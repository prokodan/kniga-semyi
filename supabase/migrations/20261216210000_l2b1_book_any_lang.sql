-- Л2b-1 (#1307, флаг book_any_lang): глава на языке рассказа, книга на любом из пяти языков. Только добавляет.
--
-- 1. book_chapters.lang += en, uk — строка главы на каждый язык книги (оригинал или один перевод с оригинала).
--    Старые значения (ru, ko, kk) — как были.
-- 2. book_chapters.manual — ручные правки семьи по абзацам на языке строки: [{paragraph, text, origin, at}]
--    (lib/book/assemble/manual.ts). Пишет только «правка абзаца» (Л2c); сборщик и перевод колонку не трогают, поэтому правка
--    не перетирается при пересборке и переводе — её накладывает показ. Умолчание — пусто.
-- Ступени лестницы языков (app_settings, ключи lang_stages и lang_stages_log) — в существующей таблице app_settings.

alter table public.book_chapters drop constraint if exists book_chapters_lang_check;
alter table public.book_chapters
  add constraint book_chapters_lang_check check (lang in ('ru', 'ko', 'kk', 'en', 'uk'));

alter table public.book_chapters add column if not exists manual jsonb not null default '[]'::jsonb;

comment on column public.book_chapters.manual is
  'Л2b-1: ручные правки семьи по абзацам [{paragraph, text, origin, at}] — не перетираются пересборкой и переводом (lib/book/assemble/manual.ts).';
