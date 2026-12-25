-- 1Б (#1931; флаги lang_tr + book_any_lang): турецкий (tr) — язык главы. Реестр lib/i18n/languages.ts турецкий язык книги
-- уже знает, а проверка book_chapters_lang_check (20261216210000_l2b1_book_any_lang.sql) — нет: строка турецкой главы не
-- вставала. Проверка только расширяется, прежние языки как были; данные не меняются, таблиц нет (RLS и права — прежние).
-- Сторож: lib/i18n/book-langs-everywhere.test.ts — новый язык книги без такой миграции не пройдёт тесты.
alter table public.book_chapters drop constraint if exists book_chapters_lang_check;
alter table public.book_chapters
  add constraint book_chapters_lang_check check (lang in ('ru', 'ko', 'kk', 'en', 'uk', 'tr'));
