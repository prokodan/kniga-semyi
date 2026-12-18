-- ТР4 (флаг review_v2; языки — lang_tr / spoken_tr): турецкий (tr) — шестой язык проверки носителями. Только расширяет проверку:
--   review_links.ui_lang += tr — интерфейс страницы носителя на его языке (как en / uk с Л1e, 20261216180000_l1e_review_v2.sql).
-- review_links.pair («ru-tr») и quality_findings.pair уже проверяются по шаблону '^[a-z]{2}-[a-z]{2}$' — их не трогаем.
-- Таблиц нет.

alter table public.review_links drop constraint if exists review_links_ui_lang_check;
alter table public.review_links
  add constraint review_links_ui_lang_check check (ui_lang is null or ui_lang in ('ru', 'ko', 'kk', 'en', 'uk', 'tr'));
