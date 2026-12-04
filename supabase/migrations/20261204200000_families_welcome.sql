-- Чат G3 (флаг welcome_intro, #840): приветствие рассказчика перед первым рассказом. Состояние — на сервере: рассказчик может
-- открыть ссылку с другого телефона.
--   welcome_autoplayed_at — звук приветствия реально пошёл (событие playing); дальше экран без автозапуска, «▶ Послушать».
--   welcome_done_at       — нажали «К первому вопросу»; экран больше не показывается.
-- Только добавляем колонки: grant и RLS у families уже есть.
alter table public.families add column if not exists welcome_autoplayed_at timestamptz null;
alter table public.families add column if not exists welcome_done_at timestamptz null;
