-- Ф5 (#1715; без флага — строк второго согласия никто не пишет, пока экран закрыт): второе согласие — передача данных за
-- рубеж (docs/legal/consent-v3-draft.md §4) и его отзыв. Журнал прежний: строки не правим и не удаляем, отзыв — новая строка
-- (action = withdrawn), решает последняя. Согласие на запись (recording) этой строкой не отзывается.
-- Проверки только расширяются, прежние строки — «дано»; таблиц нет (RLS и права — прежние).
alter table public.family_consents add column if not exists action text not null default 'given';
alter table public.family_consents drop constraint if exists family_consents_action_check;
alter table public.family_consents
  add constraint family_consents_action_check check (action = 'given' or (action = 'withdrawn' and kind = 'cross_border'));
alter table public.family_consents drop constraint if exists family_consents_kind_check;
alter table public.family_consents add constraint family_consents_kind_check check (kind in ('recording', 'cross_border'));
alter table public.family_consents drop constraint if exists family_consents_method_check;
alter table public.family_consents add constraint family_consents_method_check check (method in ('start', 'screen', 'cabinet'));
