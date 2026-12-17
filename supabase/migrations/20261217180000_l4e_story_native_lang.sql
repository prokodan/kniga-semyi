-- Л4e (#1323, #1322; флаг book_any_lang): история на языке рассказа без русского посредника.
-- Рассказ kk / ko / en / uk редактируется на своём языке (шаг edit, prompts/edit.native.md) и переводится на языки книги
-- одним шагом с оригинала. Тексты такой истории живут только в story_texts — колонки stories.text_ru / text_ko остаются
-- пустыми (их зеркало stories_mirror_texts такие строки не трогает). Старые истории — как были: оригинал — русские колонки.
-- Только добавляет: две колонки с умолчаниями и новая версия функции триггера stories_stale_translations (триггер прежний).

-- 1. Строка-оригинал: текст истории на языке рассказа после редактора (одна на историю). false — перевод или правка,
--    как у всех строк до Л4e (тогда оригинал истории — русские колонки stories).
alter table public.story_texts add column if not exists is_original boolean not null default false;
comment on column public.story_texts.is_original is
  'Л4e: строка — оригинал истории на языке рассказа (после редактора). false — перевод / правка; у старых историй оригинал — stories.text_ru.';

-- 2. С какого текста оригинала сделана строка (перевод ИИ или ручная правка семьи): sha256 оригинала, первые 16 знаков.
--    Оригинал изменился, а строка — правка семьи (origin family) → не перетираем, показываем «ваша правка сохранена —
--    проверьте» (#1322). null — до Л4e (сравнивать не с чем: флажка нет).
alter table public.story_texts add column if not exists source_hash text;
comment on column public.story_texts.source_hash is
  'Л4e (#1322): хэш текста оригинала истории, с которого сделана строка (перевод или правка). Не совпал с текущим у правки семьи — флажок «проверьте».';

-- 3. Новый русский текст (старые истории) делает переводы ИИ без колонок устаревшими — как было (20261127223100), но
--    строку-оригинал на языке рассказа не удаляем никогда: её меняет только редактор (пересборка) или семья.
create or replace function public.drop_stale_translations() returns trigger
language plpgsql as $$
begin
  if new.text_ru is distinct from old.text_ru then
    delete from public.story_texts
    where story_id = new.id and lang not in ('ru', 'ko') and origin = 'ai' and not is_original;
  end if;
  return new;
end;
$$;
