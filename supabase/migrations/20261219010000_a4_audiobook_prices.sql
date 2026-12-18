-- А4 (флаг audiobook_v1, решения Данила 18–19.12, #1518): доп «Аудиокнига» — цены каталога.
--   extra.audiobook        6 900 ₸ — обе дорожки (B «Голос рассказчика» и A «Книга вслух») на основном языке книги;
--   extra.audiobook.lang   2 900 ₸ — дорожка A на следующем языке книги (право extra.audiobook.lang.<код>);
--   extra.audiobook.redo   2 900 ₸ — переозвучка дорожки A на языке после первичной (право extra.audiobook.redo.<код>).
-- Новых таблиц нет (grant и RLS не нужны); только строки прайса, повтор — без изменений. Продаёт ручка семьи под флагом.
insert into public.prices (sku, kind, amount_kzt, active, version, valid_from, note) values
  ('extra.audiobook',      'extra', 6900, true, '2026-12-05', '2026-12-18T00:00:00Z', 'аудиокнига: обе дорожки на основном языке'),
  ('extra.audiobook.lang', 'extra', 2900, true, '2026-12-05', '2026-12-18T00:00:00Z', 'аудиокнига: книга вслух на следующем языке'),
  ('extra.audiobook.redo', 'extra', 2900, true, '2026-12-05', '2026-12-18T00:00:00Z', 'аудиокнига: переозвучка книги вслух на языке')
on conflict do nothing;
