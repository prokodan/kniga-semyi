-- Л2e (#1306, флаг review_v2): Н2 — готовность языка. Только добавляет: три новых типа задания носителю в review_links.kind.
--
--   book_compare — «Книга: сравнение»: две версии главы вслепую (сборка на языке рассказа и через русский; только вымышленные
--                  персонажи), review_items.kind = chapter, source_text / model_text — версии «А» / «Б», prompt_version =
--                  «cmp:<путь А>|<путь Б>»; ответ — review_feedback.terms.n2 = {pick: a|b|same, marks: [...]};
--   asr          — «Нас понимают?»: 5 подсказок (review_items.kind = question), носитель наговаривает ответ → расшифровка →
--                  правка; ответ — terms.n2 = {heard, said, consent: true}. Без галочки согласия запись не начинается;
--                  аудио не храним — только текст кейса для eval/asr-cases;
--   dialog       — «Живой диалог»: смоделированное интервью вымышленного персонажа (review_items.kind = question, по реплике),
--                  оценки terms.n2 = {natural, clear, respectful}.
-- Таблиц не добавляет (grant / RLS не нужны): задания живут в тех же review_links / review_items / review_feedback (#232, #353, Л1e).

alter table public.review_links drop constraint if exists review_links_kind_check;
alter table public.review_links
  add constraint review_links_kind_check
  check (kind is null or kind in ('text', 'terms', 'phrases', 'ui', 'book', 'book_compare', 'asr', 'dialog'));
